const express = require("express");
const { requireAuth } = require("./_auth");

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  const supabase = req.app.locals.supabase;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", req.user.id)
    .maybeSingle();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  if (!profile) {
    const { data: created, error: createErr } = await supabase
      .from("profiles")
      .insert({ id: req.user.id })
      .select("*")
      .single();
    if (createErr) {
      console.error(createErr);
      return res.status(500).json({ error: "DB error" });
    }
    return res.json({ profile: created });
  }

  return res.json({ profile });
});

router.put("/", requireAuth, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const body = req.body || {};

  const patch = { updated_at: new Date().toISOString() };
  if (body.full_name !== undefined) {
    patch.full_name = body.full_name ? String(body.full_name).trim().slice(0, 160) : null;
  }
  if (body.avatar_url !== undefined) {
    patch.avatar_url = body.avatar_url ? String(body.avatar_url).trim().slice(0, 500) : null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .upsert({ id: req.user.id, ...patch }, { onConflict: "id" })
    .select("*")
    .single();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  return res.json({ profile: data });
});

module.exports = router;

