const express = require("express");
const Stripe = require("stripe");
const { requireAuth } = require("./_auth");
const { requireClinic } = require("./_clinic");

const router = express.Router();

function getStripe(env) {
  const secret = String(process.env.STRIPE_SECRET_KEY || "").trim();
  if (!secret) {
    const err = new Error("Stripe is not configured (missing STRIPE_SECRET_KEY)");
    err.statusCode = 500;
    throw err;
  }
  return new Stripe(secret, { apiVersion: "2024-06-20" });
}

router.get("/stripe", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const { data, error } = await supabase
    .from("clinic_billing")
    .select("*")
    .eq("clinic_id", req.clinic.id)
    .maybeSingle();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  return res.json({ billing: data || { clinic_id: req.clinic.id } });
});

router.put("/stripe", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const body = req.body || {};

  const patch = {
    clinic_id: req.clinic.id,
    stripe_account_id: body.stripe_account_id
      ? String(body.stripe_account_id).trim().slice(0, 128)
      : null,
    stripe_customer_portal_url: body.stripe_customer_portal_url
      ? String(body.stripe_customer_portal_url).trim().slice(0, 300)
      : null,
    stripe_default_price_id: body.stripe_default_price_id
      ? String(body.stripe_default_price_id).trim().slice(0, 128)
      : null,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("clinic_billing")
    .upsert(patch, { onConflict: "clinic_id" })
    .select("*")
    .single();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }

  return res.json({ billing: data });
});

router.post("/checkout-session", requireAuth, requireClinic, async (req, res) => {
  const env = req.app.locals.env;
  const supabase = req.app.locals.supabase;

  try {
    const stripe = getStripe(env);
    const { data: billing } = await supabase
      .from("clinic_billing")
      .select("*")
      .eq("clinic_id", req.clinic.id)
      .maybeSingle();

    const priceId =
      String(req.body?.price_id || "").trim() ||
      String(billing?.stripe_default_price_id || "").trim();

    if (!priceId) return res.status(400).json({ error: "Missing price_id" });

    const successUrl = String(req.body?.success_url || "").trim();
    const cancelUrl = String(req.body?.cancel_url || "").trim();
    if (!successUrl || !cancelUrl) {
      return res.status(400).json({ error: "Missing success_url/cancel_url" });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: `${req.clinic.id}:${req.user.id}`,
      metadata: {
        clinic_id: req.clinic.id,
        user_id: req.user.id,
      },
    });

    return res.json({ url: session.url });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({ error: err.message || "Stripe error" });
  }
});

module.exports = router;

