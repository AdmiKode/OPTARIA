// Supabase Edge Function: parse-consult
// Recibe el transcript de la conversación médico-paciente y devuelve JSON clínico estructurado.
// Deploy: supabase functions deploy parse-consult
// Requiere secret: supabase secrets set OPENAI_API_KEY=sk-...

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const SYSTEM_PROMPT = `Eres un asistente clínico especializado en optometría.
Recibirás la transcripción de una consulta (conversación médico-paciente).
Extrae SOLO la información que esté explícitamente mencionada.
NO inventes datos. Si un campo no se menciona, devuelve null.

Responde ÚNICAMENTE con JSON válido (sin markdown, sin explicaciones) con esta estructura exacta:

{
  "paciente": {
    "nombre": null,
    "telefono": null,
    "fecha_nacimiento": null,
    "edad": null
  },
  "motivo": null,
  "antecedentes": null,
  "historial": {
    "presion_alta": false,
    "presion_baja": false,
    "colesterol": false,
    "diabetes": false,
    "embarazo": false,
    "notas": null
  },
  "graduacion": {
    "od": { "sph": null, "cyl": null, "eje": null, "add": null, "di": null },
    "oi": { "sph": null, "cyl": null, "eje": null, "add": null, "di": null }
  },
  "diagnostico": null,
  "observaciones": null,
  "recomendaciones": null,
  "orden": {
    "tipo_trabajo": null,
    "costo_total": null,
    "fecha_entrega": null
  }
}`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    });
  }

  try {
    const { transcript } = await req.json();
    if (!transcript || typeof transcript !== 'string') {
      return new Response(JSON.stringify({ error: 'transcript requerido' }), { status: 400 });
    }

    const openaiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiKey) {
      return new Response(JSON.stringify({ error: 'OPENAI_API_KEY no configurada' }), { status: 500 });
    }

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: transcript },
        ],
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      return new Response(JSON.stringify({ error: `OpenAI error: ${err}` }), { status: 502 });
    }

    const data = await res.json();
    const raw = data.choices?.[0]?.message?.content || '{}';
    const parsed = JSON.parse(raw);

    return new Response(JSON.stringify(parsed), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});
