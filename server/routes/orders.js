const express = require("express");
const { requireAuth } = require("./_auth");
const { requireClinic } = require("./_clinic");

const router = express.Router();

router.get("/", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("clinic_id", req.clinic.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  return res.json({ orders: data || [] });
});

router.post("/", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const body = req.body || {};

  const patientId = body.patient_id ? String(body.patient_id).trim() : null;
  const workType = String(body.work_type || "").trim().slice(0, 120);
  if (!workType) return res.status(400).json({ error: "work_type is required" });

  const status = String(body.status || "pending").trim().toLowerCase();
  const total = body.total !== undefined && body.total !== null ? Number(body.total) : null;
  const dueDate = body.due_date ? String(body.due_date).trim() : null;

  const { data, error } = await supabase
    .from("orders")
    .insert({
      clinic_id: req.clinic.id,
      patient_id: patientId,
      work_type: workType,
      status,
      total,
      due_date: dueDate,
    })
    .select("*")
    .single();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  return res.status(201).json({ order: data });
});

router.patch("/:id", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const id = String(req.params.id || "").trim();
  const body = req.body || {};

  const patch = {};
  if (body.patient_id !== undefined) patch.patient_id = body.patient_id ? String(body.patient_id).trim() : null;
  if (body.work_type !== undefined) patch.work_type = String(body.work_type || "").trim().slice(0, 120);
  if (body.status !== undefined) patch.status = String(body.status || "").trim().toLowerCase();
  if (body.total !== undefined) patch.total = body.total !== null ? Number(body.total) : null;
  if (body.due_date !== undefined) patch.due_date = body.due_date ? String(body.due_date).trim() : null;

  const { data, error } = await supabase
    .from("orders")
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
  return res.json({ order: data });
});

router.delete("/:id", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const id = String(req.params.id || "").trim();

  const { error } = await supabase
    .from("orders")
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
