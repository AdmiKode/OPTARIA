const express = require("express");
const { requireAuth } = require("./_auth");
const { requireClinic } = require("./_clinic");

const router = express.Router();

router.get("/", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const { data, error } = await supabase
    .from("frames")
    .select("*")
    .eq("clinic_id", req.clinic.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  return res.json({ frames: data || [] });
});

router.post("/", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const body = req.body || {};

  const name = String(body.name || "").trim().slice(0, 160);
  const imageUrl = String(body.image_url || "").trim();
  if (!name) return res.status(400).json({ error: "name is required" });
  if (!imageUrl) return res.status(400).json({ error: "image_url is required" });

  const widthRatio =
    body.width_ratio !== undefined && body.width_ratio !== null
      ? Number(body.width_ratio)
      : null;
  const category = body.category ? String(body.category).trim().slice(0, 80) : null;
  const price =
    body.price !== undefined && body.price !== null ? Number(body.price) : null;

  const { data, error } = await supabase
    .from("frames")
    .insert({
      clinic_id: req.clinic.id,
      name,
      image_url: imageUrl,
      width_ratio: widthRatio,
      category,
      price,
    })
    .select("*")
    .single();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  return res.status(201).json({ frame: data });
});

router.patch("/:id", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const id = String(req.params.id || "").trim();
  const body = req.body || {};

  const patch = {};
  if (body.name !== undefined) patch.name = String(body.name || "").trim().slice(0, 160);
  if (body.image_url !== undefined) patch.image_url = String(body.image_url || "").trim();
  if (body.width_ratio !== undefined)
    patch.width_ratio = body.width_ratio !== null ? Number(body.width_ratio) : null;
  if (body.category !== undefined)
    patch.category = body.category ? String(body.category).trim().slice(0, 80) : null;
  if (body.price !== undefined) patch.price = body.price !== null ? Number(body.price) : null;

  const { data, error } = await supabase
    .from("frames")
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
  return res.json({ frame: data });
});

router.delete("/:id", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const id = String(req.params.id || "").trim();

  const { error } = await supabase
    .from("frames")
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
