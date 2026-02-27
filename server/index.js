const fs = require("fs");
const path = require("path");

const dotenv = require("dotenv");

function loadDotenv() {
  const serverEnvPath = path.resolve(__dirname, ".env");
  const rootEnvLocalPath = path.resolve(__dirname, "..", ".env.local");

  if (fs.existsSync(serverEnvPath)) {
    dotenv.config({ path: serverEnvPath });
    return;
  }

  if (fs.existsSync(rootEnvLocalPath)) {
    dotenv.config({ path: rootEnvLocalPath });
  }
}

loadDotenv();

if (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
  fs.writeFileSync(
    "/tmp/google-sa.json",
    process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON
  );
  process.env.GOOGLE_APPLICATION_CREDENTIALS = "/tmp/google-sa.json";
}

const express = require("express");
const cors = require("cors");

const { loadEnv } = require("./config/env");
const { createSupabaseAdmin } = require("./services/supabaseAdmin");

const whatsappRoutes = require("./routes/whatsapp");
const llmRoutes = require("./routes/llm");
const ttsRoutes = require("./routes/tts");
const sttRoutes = require("./routes/stt");
const clinicsRoutes = require("./routes/clinics");
const patientsRoutes = require("./routes/patients");
const ordersRoutes = require("./routes/orders");
const appointmentsRoutes = require("./routes/appointments");
const framesRoutes = require("./routes/frames");
const billingRoutes = require("./routes/billing");
const pdfRoutes = require("./routes/pdfs");
const profileRoutes = require("./routes/profile");

const env = loadEnv();
const supabaseAdmin = createSupabaseAdmin(env);

const app = express();
app.set("trust proxy", 1);

app.use(cors({ origin: true }));
app.use(express.json({ limit: "10mb" }));

app.locals.env = env;
app.locals.supabase = supabaseAdmin;

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/webhooks/twilio", whatsappRoutes);
app.use("/api/clinics", clinicsRoutes);
app.use("/api/patients", patientsRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/appointments", appointmentsRoutes);
app.use("/api/frames", framesRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/pdfs", pdfRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/llm", llmRoutes);
app.use("/api/tts", ttsRoutes);
app.use("/api/stt", sttRoutes);

app.listen(env.port, "0.0.0.0", () => {
  console.log(`OPTARIA API running on :${env.port}`);
});
