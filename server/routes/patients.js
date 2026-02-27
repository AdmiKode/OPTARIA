const express = require("express");
const { requireAuth } = require("./_auth");
const { requireClinic } = require("./_clinic");

const router = express.Router();

router.get("/", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;

  const { data, error } = await supabase
    .from("patients")
    .select("*")
    .eq("clinic_id", req.clinic.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  return res.json({ patients: data || [] });
});

router.get("/:id", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const id = String(req.params.id || "").trim();

  const { data, error } = await supabase
    .from("patients")
    .select("*")
    .eq("clinic_id", req.clinic.id)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  if (!data) return res.status(404).json({ error: "Not found" });
  return res.json({ patient: data });
});

router.post("/", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const body = req.body || {};

  const fullName = String(body.full_name || "").trim().slice(0, 160);
  if (!fullName) return res.status(400).json({ error: "full_name is required" });

  const phone = body.phone ? String(body.phone).trim().slice(0, 40) : null;
  const email = body.email ? String(body.email).trim().slice(0, 160) : null;
  const birthDate = body.birth_date ? String(body.birth_date).trim() : null;

  const { data, error } = await supabase
    .from("patients")
    .insert({
      clinic_id: req.clinic.id,
      full_name: fullName,
      phone,
      email,
      birth_date: birthDate,
      status: "active",
    })
    .select("*")
    .single();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  return res.status(201).json({ patient: data });
});

router.patch("/:id", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const id = String(req.params.id || "").trim();
  const body = req.body || {};

  const patch = {};
  if (body.full_name !== undefined) {
    const v = String(body.full_name || "").trim().slice(0, 160);
    if (!v) return res.status(400).json({ error: "full_name cannot be empty" });
    patch.full_name = v;
  }
  if (body.phone !== undefined) patch.phone = body.phone ? String(body.phone).trim().slice(0, 40) : null;
  if (body.email !== undefined) patch.email = body.email ? String(body.email).trim().slice(0, 160) : null;
  if (body.birth_date !== undefined) patch.birth_date = body.birth_date ? String(body.birth_date).trim() : null;
  if (body.status !== undefined) patch.status = String(body.status).trim().toLowerCase();

  const { data, error } = await supabase
    .from("patients")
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
  return res.json({ patient: data });
});

router.delete("/:id", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const id = String(req.params.id || "").trim();

  const { error } = await supabase
    .from("patients")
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
