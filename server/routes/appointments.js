const express = require("express");
const { requireAuth } = require("./_auth");
const { requireClinic } = require("./_clinic");

const router = express.Router();

function startEndForDate(dateStr) {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) return null;
  const start = new Date(d);
  const end = new Date(d);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

router.get("/", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const date = req.query.date ? String(req.query.date).trim() : "";

  let query = supabase
    .from("appointments")
    .select("*")
    .eq("clinic_id", req.clinic.id)
    .order("starts_at", { ascending: true });

  if (date) {
    const range = startEndForDate(date);
    if (!range) return res.status(400).json({ error: "Invalid date" });
    query = query.gte("starts_at", range.start).lt("starts_at", range.end);
  }

  const { data, error } = await query;

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  return res.json({ appointments: data || [] });
});

router.post("/", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const body = req.body || {};

  const patientId = body.patient_id ? String(body.patient_id).trim() : null;
  const startsAt = String(body.starts_at || "").trim();
  if (!startsAt) return res.status(400).json({ error: "starts_at is required" });

  const type = String(body.type || "").trim().slice(0, 120);
  const status = String(body.status || "pending").trim().toLowerCase();

  const { data, error } = await supabase
    .from("appointments")
    .insert({
      clinic_id: req.clinic.id,
      patient_id: patientId,
      starts_at: startsAt,
      type,
      status,
    })
    .select("*")
    .single();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  return res.status(201).json({ appointment: data });
});

router.patch("/:id", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const id = String(req.params.id || "").trim();
  const body = req.body || {};

  const patch = {};
  if (body.patient_id !== undefined) patch.patient_id = body.patient_id ? String(body.patient_id).trim() : null;
  if (body.starts_at !== undefined) patch.starts_at = body.starts_at ? String(body.starts_at).trim() : null;
  if (body.type !== undefined) patch.type = String(body.type || "").trim().slice(0, 120);
  if (body.status !== undefined) patch.status = String(body.status || "").trim().toLowerCase();

  const { data, error } = await supabase
    .from("appointments")
    .update(patch)
    .eq("id", id)
    .eq("clinic_id", req.clinic.id)
    .select("*")
    .maybeSingle();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  if (!data) return res.status(404).json({ error: "Not found" });
  return res.json({ appointment: data });
});

router.delete("/:id", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const id = String(req.params.id || "").trim();

  const { error } = await supabase
    .from("appointments")
    .delete()
    .eq("id", id)
    .eq("clinic_id", req.clinic.id);

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  return res.json({ ok: true });
});

module.exports = router;
