const express = require("express");
const { createAssemblyAIService } = require("../services/sttAssemblyAI");

const router = express.Router();

router.post("/", async (req, res) => {
  const env = req.app.locals.env;
  const { audioUrl } = req.body || {};

  if (!audioUrl || typeof audioUrl !== "string") {
    return res.status(400).json({ error: "audioUrl is required" });
  }

  try {
    const stt = createAssemblyAIService({ apiKey: env.assemblyAiApiKey });
    const result = await stt.transcribeFromUrl({ audioUrl });
    return res.json({ text: result.text });
  } catch (err) {
    return res.status(500).json({ error: err.message || "STT error" });
  }
});

module.exports = router;

