const Anthropic = require("@anthropic-ai/sdk");

function splitSystem(messages) {
  const systemParts = [];
  const rest = [];
  for (const m of messages || []) {
    if (m?.role === "system") systemParts.push(String(m.content ?? ""));
    else rest.push(m);
  }
  return { system: systemParts.join("\n\n").trim(), messages: rest };
}

function createAnthropicService({ apiKey, defaultModel }) {
  const client = new Anthropic({ apiKey });

  async function chat({ messages, temperature = 0.2, model }) {
    const { system, messages: nonSystem } = splitSystem(messages);
    const resp = await client.messages.create({
      model: model || defaultModel,
      temperature,
      system: system || undefined,
      max_tokens: 1024,
      messages: nonSystem.map((m) => ({
        role: m.role,
        content: String(m.content ?? ""),
      })),
    });

    const text = (resp.content || [])
      .filter((c) => c.type === "text")
      .map((c) => c.text)
      .join("");

    return { text, raw: resp };
  }

  return { chat };
}

module.exports = { createAnthropicService };

