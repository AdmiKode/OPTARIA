const axios = require("axios");

function createGroqService({ apiKey, defaultModel }) {
  const client = axios.create({
    baseURL: "https://api.groq.com/openai/v1",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    timeout: 60_000,
  });

  async function chat({ messages, temperature = 0.2, model }) {
    const resp = await client.post("/chat/completions", {
      model: model || defaultModel,
      temperature,
      messages,
    });
    const choice = resp.data?.choices?.[0];
    return { text: choice?.message?.content ?? "", raw: resp.data };
  }

  return { chat };
}

module.exports = { createGroqService };

