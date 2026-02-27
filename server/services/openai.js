const OpenAI = require("openai");

function createOpenAIService({ apiKey, defaultModel }) {
  const client = new OpenAI({ apiKey });

  async function chat({ messages, temperature = 0.2, model }) {
    const resp = await client.chat.completions.create({
      model: model || defaultModel,
      temperature,
      messages,
    });
    const choice = resp.choices?.[0];
    return {
      text: choice?.message?.content ?? "",
      raw: resp,
    };
  }

  return { chat };
}

module.exports = { createOpenAIService };

