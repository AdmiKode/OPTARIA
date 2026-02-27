# OPTARIA API (server)

Node/Express backend (server-only keys). Se despliega separado del frontend Vite.

## Endpoints

- `GET /health` → `{ ok: true }`
- `POST /webhooks/twilio/whatsapp` → Webhook WhatsApp (Twilio)
- `POST /api/llm` → LLM gateway (OpenAI/Anthropic/Groq)
- `POST /api/stt` → Speech-to-Text (AssemblyAI)
- `POST /api/tts` → Text-to-Speech (Google)
- `GET /api/pdfs/order/:id` → PDF orden
- `GET /api/pdfs/patient/:id` → PDF expediente (básico)
- `GET /api/profile` / `PUT /api/profile` → Perfil
- `GET/PUT /api/billing/stripe` → Stripe settings

## Variables de entorno

Copiar `server/.env.example` a `server/.env` (local) o configurar en Render:

- **Supabase (server-only)**
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY`
- **Twilio (server-only)**
  - `TWILIO_AUTH_TOKEN`
  - `PUBLIC_BASE_URL` (recomendado en producción; ej: `https://optaria-api.onrender.com`)
- **LLMs / Voz (server-only)**
  - `OPENAI_API_KEY`
  - `ANTHROPIC_API_KEY`
  - `GROQ_API_KEY`
  - `ASSEMBLYAI_API_KEY`
  - Google TTS: `GOOGLE_APPLICATION_CREDENTIALS` (archivo) o `GOOGLE_APPLICATION_CREDENTIALS_JSON` (string) o `GOOGLE_CLOUD_TTS_API_KEY`
  - Stripe: `STRIPE_SECRET_KEY`

## DB schema (Supabase)

Ejecuta `server/db/schema.sql` en el SQL editor de Supabase.

## Desarrollo local

- Instalar deps: `cd server && npm install`
- Correr: `npm run dev`

## Twilio (WhatsApp)

En Twilio Sandbox settings:
- **When a message comes in** → `https://TU_BACKEND/webhooks/twilio/whatsapp`
- Method: `POST`

Recomendado en producción: define `PUBLIC_BASE_URL` para que la validación de firma Twilio sea estable detrás de proxies (Render).
