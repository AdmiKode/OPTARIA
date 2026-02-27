const fs = require("fs");
const path = require("path");

function required(name) {
  const value = process.env[name];
  if (!value || String(value).trim().length === 0) {
    throw new Error(`[env] Missing required variable: ${name}`);
  }
  return value;
}

function optional(name, fallback = undefined) {
  const value = process.env[name];
  if (!value || String(value).trim().length === 0) return fallback;
  return value;
}

function parsePort(value, fallback) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function ensureGoogleCredentials() {
  const googleCredentialsPath = optional("GOOGLE_APPLICATION_CREDENTIALS");
  const googleApiKey = optional("GOOGLE_CLOUD_TTS_API_KEY");

  if (googleCredentialsPath) {
    const resolved = path.isAbsolute(googleCredentialsPath)
      ? googleCredentialsPath
      : path.resolve(process.cwd(), googleCredentialsPath);

    if (!fs.existsSync(resolved)) {
      throw new Error(
        `[env] GOOGLE_APPLICATION_CREDENTIALS points to a missing file: ${resolved}`
      );
    }
    return { googleCredentialsPath: resolved, googleApiKey };
  } else if (!googleApiKey) {
    throw new Error(
      "[env] Missing Google TTS auth: set GOOGLE_APPLICATION_CREDENTIALS (recommended) or GOOGLE_CLOUD_TTS_API_KEY"
    );
  }

  return { googleCredentialsPath: "", googleApiKey };
}

function loadEnv() {
  const nodeEnv = optional("NODE_ENV", "development");
  const port = parsePort(optional("PORT"), 5000);

  const publicBaseUrl = optional("PUBLIC_BASE_URL");

  const supabaseUrl = optional("SUPABASE_URL") || optional("VITE_SUPABASE_URL");
  if (!supabaseUrl) {
    throw new Error("[env] Missing required variable: SUPABASE_URL");
  }

  const supabaseServiceRoleKey = required("SUPABASE_SERVICE_ROLE_KEY");

  const twilioAuthToken = required("TWILIO_AUTH_TOKEN");

  const openaiApiKey = required("OPENAI_API_KEY");
  const anthropicApiKey = required("ANTHROPIC_API_KEY");
  const groqApiKey = required("GROQ_API_KEY");
  const assemblyAiApiKey = required("ASSEMBLYAI_API_KEY");

  const openaiModel = optional("OPENAI_MODEL", "gpt-4.1-mini");
  const anthropicModel = optional("ANTHROPIC_MODEL", "claude-3-5-sonnet-latest");
  const groqModel = optional("GROQ_MODEL", "llama-3.1-70b-versatile");

  const { googleCredentialsPath, googleApiKey } = ensureGoogleCredentials();

  return {
    nodeEnv,
    port,
    publicBaseUrl,
    supabaseUrl,
    supabaseServiceRoleKey,
    twilioAuthToken,
    openaiApiKey,
    openaiModel,
    anthropicApiKey,
    anthropicModel,
    groqApiKey,
    groqModel,
    assemblyAiApiKey,
    googleCredentialsPath,
    googleApiKey,
  };
}

module.exports = { loadEnv };
