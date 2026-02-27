const express = require("express");

const { createOpenAIService } = require("../services/openai");
const { createAnthropicService } = require("../services/anthropic");
const { createGroqService } = require("../services/groq");

const router = express.Router();

function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error("messages must be a non-empty array");
  }
  for (const m of messages) {
    if (!m || typeof m !== "object") throw new Error("invalid message");
    if (!["system", "user", "assistant"].includes(m.role)) {
      throw new Error("invalid role");
    }
    if (typeof m.content !== "string") throw new Error("content must be string");
  }
}

router.post("/", async (req, res) => {
  const env = req.app.locals.env;
  const { provider, messages, temperature, model } = req.body || {};

  try {
    validateMessages(messages);
    const temp =
      typeof temperature === "number" && Number.isFinite(temperature)
        ? temperature
        : 0.2;

    if (provider === "openai") {
      const openai = createOpenAIService({
        apiKey: env.openaiApiKey,
        defaultModel: env.openaiModel,
      });
      const result = await openai.chat({ messages, temperature: temp, model });
      return res.json({ provider, text: result.text });
    }

    if (provider === "anthropic") {
      const anthropic = createAnthropicService({
        apiKey: env.anthropicApiKey,
        defaultModel: env.anthropicModel,
      });
      const result = await anthropic.chat({ messages, temperature: temp, model });
      return res.json({ provider, text: result.text });
    }

    if (provider === "groq") {
      const groq = createGroqService({
        apiKey: env.groqApiKey,
        defaultModel: env.groqModel,
      });
      const result = await groq.chat({ messages, temperature: temp, model });
      return res.json({ provider, text: result.text });
    }

    return res.status(400).json({ error: "Invalid provider" });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Bad request" });
  }
});

module.exports = router;

