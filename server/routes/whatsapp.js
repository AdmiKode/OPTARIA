const express = require("express");
const twilio = require("twilio");

const router = express.Router();

function normalizeText(text) {
  return String(text ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase();
}

function buildPublicUrl(req) {
  const env = req.app.locals.env;
  if (env.publicBaseUrl) {
    return `${env.publicBaseUrl}${req.originalUrl}`;
  }
  const proto = (req.headers["x-forwarded-proto"] || req.protocol || "https")
    .toString()
    .split(",")[0]
    .trim();
  const host = (req.headers["x-forwarded-host"] || req.headers.host || "")
    .toString()
    .split(",")[0]
    .trim();
  return `${proto}://${host}${req.originalUrl}`;
}

function twimlMessage(res, text) {
  const MessagingResponse = twilio.twiml.MessagingResponse;
  const twiml = new MessagingResponse();
  twiml.message(text);
  res.type("text/xml");
  res.send(twiml.toString());
}

async function ensureThread({ supabase, clinicId, waFrom }) {
  const { data: threads, error } = await supabase
    .from("wa_threads")
    .select("*")
    .eq("clinic_id", clinicId)
    .eq("wa_from", waFrom)
    .order("updated_at", { ascending: false })
    .limit(1);

  if (error) throw error;
  if (threads && threads.length > 0) return threads[0];

  const { data: created, error: createErr } = await supabase
    .from("wa_threads")
    .insert({
      clinic_id: clinicId,
      wa_from: waFrom,
      state: "ONBOARDING",
      context: {},
    })
    .select("*")
    .single();

  if (createErr) throw createErr;
  return created;
}

function parseJoin(text) {
  const match = String(text ?? "").trim().match(/^JOIN\s+([A-Za-z0-9-]{3,32})$/);
  if (!match) return null;
  return match[1].toUpperCase();
}

function mergeContext(base, patch) {
  return { ...(base || {}), ...(patch || {}) };
}

function handleStateMachine({ state, message, context, clinicName }) {
  const normalized = normalizeText(message);

  if (state === "ONBOARDING") {
    if (
      normalized === "NUEVA CONSULTA" ||
      normalized === "CONSULTA" ||
      normalized === "INICIAR"
    ) {
      return {
        reply: `Perfecto. Empecemos.\n1) Nombre completo del paciente:`,
        nextState: "INTAKE",
      };
    }
    return {
      reply: `Bienvenido a ${clinicName}.\nEscribe:\n- NUEVA CONSULTA\n- CITA\n- ORDENES`,
      nextState: "ONBOARDING",
    };
  }

  if (state === "INTAKE") {
    if (!context.patient_name) {
      return {
        reply: `Gracias. 2) ¿Qué síntomas presenta? (ej: visión borrosa, dolor, ardor)`,
        nextState: "INTAKE",
        contextPatch: { patient_name: message.trim() },
      };
    }
    if (!context.symptoms) {
      return {
        reply:
          "3) ¿Desde cuándo inició? (ej: 3 días / 2 semanas / 1 mes)\n\nCuando termines escribe: LISTO",
        nextState: "INTAKE",
        contextPatch: { symptoms: message.trim() },
      };
    }
    if (!context.onset && normalized !== "LISTO") {
      return {
        reply:
          "Anotado. Cuando termines escribe: LISTO\n\nSi quieres agregar otro detalle, escríbelo ahora.",
        nextState: "INTAKE",
        contextPatch: { onset: message.trim() },
      };
    }
    if (normalized === "LISTO") {
      return {
        reply:
          "Pasemos al examen.\nEnvía la graduación en este formato:\nOD SPH CYL EJE | OI SPH CYL EJE\nEj: OD -1.00 -0.50 90 | OI -0.75 -0.25 80",
        nextState: "EXAM",
      };
    }
    return {
      reply: "Ok. Escribe LISTO para pasar al examen.",
      nextState: "INTAKE",
    };
  }

  if (state === "EXAM") {
    if (!context.rx_raw) {
      return {
        reply:
          "Recibido. ¿ADD (si aplica)?\nEj: +1.50\nSi no aplica escribe: NO",
        nextState: "EXAM",
        contextPatch: { rx_raw: message.trim() },
      };
    }
    if (!context.add) {
      return {
        reply:
          "¿Qué tipo de trabajo se cotiza? (ej: monofocal / progresivo / contacto) ",
        nextState: "QUOTE",
        contextPatch: { add: message.trim() },
      };
    }
  }

  if (state === "QUOTE") {
    if (!context.job_type) {
      return {
        reply:
          "¿Presupuesto estimado o rango? (ej: $1500 - $2500)\n(Después confirmamos armazón y entrega).",
        nextState: "QUOTE",
        contextPatch: { job_type: message.trim() },
      };
    }
    if (!context.quote_range) {
      return {
        reply:
          "Listo. ¿Fecha estimada de entrega? (ej: 3 días / viernes)\n\nEscribe FINALIZAR para cerrar.",
        nextState: "DELIVERY",
        contextPatch: { quote_range: message.trim() },
      };
    }
  }

  if (state === "DELIVERY") {
    if (normalized === "FINALIZAR") {
      return {
        reply:
          "Consulta registrada. Si necesitas otra, escribe NUEVA CONSULTA.",
        nextState: "FOLLOWUP",
      };
    }
    if (!context.delivery_eta) {
      return {
        reply: "Perfecto. Escribe FINALIZAR para cerrar.",
        nextState: "DELIVERY",
        contextPatch: { delivery_eta: message.trim() },
      };
    }
    return {
      reply: "Escribe FINALIZAR para cerrar.",
      nextState: "DELIVERY",
    };
  }

  return {
    reply: "Ok. Escribe NUEVA CONSULTA para comenzar.",
    nextState: "ONBOARDING",
  };
}

const rateWindowMs = 60_000;
const maxPerWindow = 20;
const rateBuckets = new Map();

function checkRateLimit(key) {
  const now = Date.now();
  const bucket = rateBuckets.get(key) || { start: now, count: 0 };
  if (now - bucket.start > rateWindowMs) {
    bucket.start = now;
    bucket.count = 0;
  }
  bucket.count += 1;
  rateBuckets.set(key, bucket);
  return bucket.count <= maxPerWindow;
}

router.post(
  "/whatsapp",
  express.urlencoded({ extended: false }),
  async (req, res) => {
    const env = req.app.locals.env;
    const supabase = req.app.locals.supabase;

    const signature = req.header("x-twilio-signature") || "";
    const url = buildPublicUrl(req);
    const isValid = twilio.validateRequest(
      env.twilioAuthToken,
      signature,
      url,
      req.body
    );

    if (!isValid) {
      return res.status(403).json({ error: "Invalid Twilio signature" });
    }

    const waFrom = String(req.body.From ?? "").trim();
    const body = String(req.body.Body ?? "").trim().slice(0, 2000);
    const profileName = String(req.body.ProfileName ?? "").trim().slice(0, 120);

    if (!waFrom) {
      return res.status(400).json({ error: "Missing From" });
    }

    if (!checkRateLimit(waFrom)) {
      return twimlMessage(res, "Demasiados mensajes. Intenta de nuevo en 1 minuto.");
    }

    const { data: contact, error: contactErr } = await supabase
      .from("wa_contacts")
      .select("*")
      .eq("wa_from", waFrom)
      .maybeSingle();

    if (contactErr) {
      console.error(contactErr);
      return res.status(500).json({ error: "DB error" });
    }

    if (!contact) {
      const clinicCode = parseJoin(body);
      if (!clinicCode) {
        return twimlMessage(
          res,
          "Para comenzar escribe:\nJOIN CÓDIGO_DE_TU_ÓPTICA\n\nEj: JOIN OPT-7H3K"
        );
      }

      const { data: clinic, error: clinicErr } = await supabase
        .from("clinics")
        .select("*")
        .eq("code", clinicCode)
        .eq("status", "active")
        .maybeSingle();

      if (clinicErr) {
        console.error(clinicErr);
        return res.status(500).json({ error: "DB error" });
      }

      if (!clinic) {
        return twimlMessage(
          res,
          "Código inválido. Verifica con tu óptica y vuelve a intentar.\n\nEj: JOIN OPT-7H3K"
        );
      }

      const nowIso = new Date().toISOString();
      const { data: createdContact, error: createContactErr } = await supabase
        .from("wa_contacts")
        .insert({
          clinic_id: clinic.id,
          wa_from: waFrom,
          display_name: profileName || null,
          last_seen_at: nowIso,
        })
        .select("*")
        .single();

      if (createContactErr) {
        console.error(createContactErr);
        return res.status(500).json({ error: "DB error" });
      }

      const { data: thread, error: createThreadErr } = await supabase
        .from("wa_threads")
        .insert({
          clinic_id: clinic.id,
          wa_from: waFrom,
          state: "ONBOARDING",
          context: {},
          updated_at: nowIso,
        })
        .select("*")
        .single();

      if (createThreadErr) {
        console.error(createThreadErr);
        return res.status(500).json({ error: "DB error" });
      }

      await supabase.from("wa_messages").insert({
        thread_id: thread.id,
        direction: "out",
        body: `Bienvenido a ${clinic.name}. Escribe NUEVA CONSULTA para comenzar.`,
        payload: { kind: "onboarding" },
      });

      return twimlMessage(
        res,
        `Bienvenido a ${clinic.name}. Escribe NUEVA CONSULTA para comenzar.`
      );
    }

    const { data: clinic, error: clinicErr } = await supabase
      .from("clinics")
      .select("*")
      .eq("id", contact.clinic_id)
      .maybeSingle();

    if (clinicErr) {
      console.error(clinicErr);
      return res.status(500).json({ error: "DB error" });
    }

    const thread = await ensureThread({
      supabase,
      clinicId: contact.clinic_id,
      waFrom,
    });

    const nowIso = new Date().toISOString();

    await supabase.from("wa_contacts").update({ last_seen_at: nowIso }).eq("id", contact.id);

    const { error: msgErr } = await supabase.from("wa_messages").insert({
      thread_id: thread.id,
      direction: "in",
      body,
      payload: { profileName },
    });

    if (msgErr) {
      console.error(msgErr);
      return res.status(500).json({ error: "DB error" });
    }

    const result = handleStateMachine({
      state: thread.state,
      message: body,
      context: thread.context || {},
      clinicName: clinic?.name || "OPTARIA",
    });

    const nextContext = mergeContext(thread.context, result.contextPatch);

    const { error: updateErr } = await supabase
      .from("wa_threads")
      .update({
        state: result.nextState,
        context: nextContext,
        updated_at: nowIso,
      })
      .eq("id", thread.id);

    if (updateErr) {
      console.error(updateErr);
      return res.status(500).json({ error: "DB error" });
    }

    await supabase.from("wa_messages").insert({
      thread_id: thread.id,
      direction: "out",
      body: result.reply,
      payload: { state: result.nextState },
    });

    return twimlMessage(res, result.reply);
  }
);

module.exports = router;
