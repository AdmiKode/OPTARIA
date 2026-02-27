const express = require("express");
const { requireAuth } = require("./_auth");

const router = express.Router();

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
  if (!clinicId) return res.status(400).json({ error: "Missing x-clinic-id" });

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
  return res.json({ clinic, role: membership.role });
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
