function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(value || "")
  );
}

async function requireClinic(req, res, next) {
  const supabase = req.app.locals.supabase;
  const clinicId = String(req.header("x-clinic-id") || "").trim();

  if (!isUuid(clinicId)) {
    return res.status(400).json({ error: "Missing or invalid x-clinic-id" });
  }

  const { data: clinic, error } = await supabase
    .from("clinics")
    .select("*")
    .eq("id", clinicId)
    .eq("status", "active")
    .maybeSingle();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  if (!clinic) {
    return res.status(403).json({ error: "Clinic not found or inactive" });
  }

  if (req.user?.id) {
    const { data: membership, error: memErr } = await supabase
      .from("clinic_members")
      .select("id,role")
      .eq("clinic_id", clinic.id)
      .eq("user_id", req.user.id)
      .maybeSingle();

    if (memErr) {
      console.error(memErr);
      return res.status(500).json({ error: "DB error" });
    }

    if (!membership) {
      return res.status(403).json({ error: "User is not a member of this clinic" });
    }

    req.membership = membership;
  }

  req.clinic = clinic;
  return next();
}

module.exports = { requireClinic };
