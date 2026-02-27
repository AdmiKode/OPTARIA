const express = require("express");
const { createGoogleTtsService } = require("../services/ttsGoogle");

const router = express.Router();

router.post("/", async (req, res) => {
  const env = req.app.locals.env;
  const { text, voiceName, languageCode, speakingRate } = req.body || {};

  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "text is required" });
  }

  try {
    const tts = createGoogleTtsService({
      credentialsPath: env.googleCredentialsPath,
      apiKey: env.googleApiKey,
    });

    const result = await tts.synthesize({
      text,
      voiceName,
      languageCode,
      speakingRate,
    });

    return res.json({ audioBase64: result.audioContent });
  } catch (err) {
    return res.status(500).json({ error: err.message || "TTS error" });
  }
});

module.exports = router;

