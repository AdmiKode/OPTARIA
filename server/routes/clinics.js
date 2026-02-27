const express = require("express");
const { requireAuth } = require("./_auth");
const crypto = require("crypto");

const router = express.Router();

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(value || "")
  );
}

function generateClinicCode() {
  return `OPT-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
}

router.post("/resolve", async (req, res) => {
  const supabase = req.app.locals.supabase;
  const code = String(req.body?.code || "")
    .trim()
    .toUpperCase()
    .slice(0, 32);

  if (!code) {
    return res.status(400).json({ error: "code is required" });
  }

  const { data: clinic, error } = await supabase
    .from("clinics")
    .select("id,name,code,status,timezone,default_language")
    .eq("code", code)
    .eq("status", "active")
    .maybeSingle();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  if (!clinic) {
    return res.status(404).json({ error: "Clinic code not found" });
  }

  return res.json({ clinic });
});

router.get("/me", requireAuth, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const clinicId = String(req.header("x-clinic-id") || "").trim();

  // Back-compat: if client passes x-clinic-id, validate membership for that clinic.
  if (clinicId) {
    if (!isUuid(clinicId)) return res.status(400).json({ error: "Invalid x-clinic-id" });

    const { data: clinic, error } = await supabase
      .from("clinics")
      .select("*")
      .eq("id", clinicId)
      .maybeSingle();

    if (error) {
      console.error(error);
      return res.status(500).json({ error: "DB error" });
    }
    if (!clinic) return res.status(404).json({ error: "Clinic not found" });

    const { data: membership, error: memErr } = await supabase
      .from("clinic_members")
      .select("role")
      .eq("clinic_id", clinic.id)
      .eq("user_id", req.user.id)
      .maybeSingle();

    if (memErr) {
      console.error(memErr);
      return res.status(500).json({ error: "DB error" });
    }

    if (!membership) return res.status(403).json({ error: "Not a member" });
    return res.json({ clinic, role: membership.role, clinics: [clinic] });
  }

  // Default: list all clinics where this user is a member.
  const { data: rows, error: rowsErr } = await supabase
    .from("clinic_members")
    .select(
      "role, clinic:clinics(id,name,code,status,timezone,default_language,created_at)"
    )
    .eq("user_id", req.user.id);

  if (rowsErr) {
    console.error(rowsErr);
    return res.status(500).json({ error: "DB error" });
  }

  const clinics = (rows || [])
    .map((r) => ({ ...(r.clinic || {}), role: r.role }))
    .filter((c) => c && c.id && c.status === "active");

  return res.json({ clinics });
});

router.post("/bootstrap", requireAuth, async (req, res) => {
  const supabase = req.app.locals.supabase;

  // If user already has a clinic, return the first active one.
  const { data: rows, error: rowsErr } = await supabase
    .from("clinic_members")
    .select("role, clinic:clinics(id,name,code,status,timezone,default_language,created_at)")
    .eq("user_id", req.user.id);

  if (rowsErr) {
    console.error(rowsErr);
    return res.status(500).json({ error: "DB error" });
  }

  const existing = (rows || [])
    .map((r) => ({ ...(r.clinic || {}), role: r.role }))
    .find((c) => c && c.id && c.status === "active");

  if (existing) {
    return res.json({ clinic: existing });
  }

  const name = String(req.body?.name || "").trim().slice(0, 120) || "Mi óptica";
  const timezone = String(req.body?.timezone || "").trim().slice(0, 64) || null;
  const default_language =
    String(req.body?.default_language || "").trim().slice(0, 16) || "es-MX";

  let created = null;
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = generateClinicCode();
    const { data: clinic, error: clinicErr } = await supabase
      .from("clinics")
      .insert({ name, code, timezone, default_language, status: "active" })
      .select("*")
      .single();

    if (!clinicErr) {
      created = clinic;
      break;
    }

    // Unique violation? retry; else fail.
    if (!String(clinicErr.message || "").toLowerCase().includes("duplicate")) {
      console.error(clinicErr);
      return res.status(500).json({ error: "DB error" });
    }
  }

  if (!created) {
    return res.status(500).json({ error: "Could not create clinic" });
  }

  const { error: memErr } = await supabase.from("clinic_members").upsert(
    {
      clinic_id: created.id,
      user_id: req.user.id,
      role: "owner",
    },
    { onConflict: "clinic_id,user_id" }
  );

  if (memErr) {
    console.error(memErr);
    return res.status(500).json({ error: "DB error" });
  }

  return res.json({ clinic: created });
});

router.post("/join", requireAuth, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const code = String(req.body?.code || "")
    .trim()
    .toUpperCase()
    .slice(0, 32);

  if (!code) return res.status(400).json({ error: "code is required" });

  const { data: clinic, error: clinicErr } = await supabase
    .from("clinics")
    .select("*")
    .eq("code", code)
    .eq("status", "active")
    .maybeSingle();

  if (clinicErr) {
    console.error(clinicErr);
    return res.status(500).json({ error: "DB error" });
  }

  if (!clinic) return res.status(404).json({ error: "Clinic code not found" });

  const { error: upsertErr } = await supabase.from("clinic_members").upsert(
    {
      clinic_id: clinic.id,
      user_id: req.user.id,
      role: "staff",
    },
    { onConflict: "clinic_id,user_id" }
  );

  if (upsertErr) {
    console.error(upsertErr);
    return res.status(500).json({ error: "DB error" });
  }

  return res.json({ clinic });
});

module.exports = router;
