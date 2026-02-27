async function requireAuth(req, res, next) {
  const supabase = req.app.locals.supabase;
  const header = String(req.header("authorization") || "").trim();

  const match = header.match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1] : "";

  if (!token) {
    return res.status(401).json({ error: "Missing Authorization bearer token" });
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error) {
    return res.status(401).json({ error: "Invalid token" });
  }

  if (!data?.user) {
    return res.status(401).json({ error: "Invalid token" });
  }

  req.user = data.user;
  return next();
}

module.exports = { requireAuth };

