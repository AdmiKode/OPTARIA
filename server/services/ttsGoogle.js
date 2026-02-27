const axios = require("axios");
const textToSpeech = require("@google-cloud/text-to-speech");

function createGoogleTtsService({ credentialsPath, apiKey }) {
  const hasCredentialsFile = Boolean(credentialsPath && credentialsPath.length > 0);
  const hasApiKey = Boolean(apiKey && apiKey.length > 0);
  const client = hasCredentialsFile
    ? new textToSpeech.TextToSpeechClient({ keyFilename: credentialsPath })
    : null;

  async function synthesize({
    text,
    languageCode = "es-MX",
    voiceName,
    speakingRate = 1.0,
  }) {
    const inputText = String(text ?? "").trim();
    if (!inputText) throw new Error("Missing text");

    if (!hasCredentialsFile && hasApiKey) {
      const resp = await axios.post(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          input: { text: inputText },
          voice: { languageCode, name: voiceName },
          audioConfig: { audioEncoding: "MP3", speakingRate },
        },
        { timeout: 60_000 }
      );
      return { audioContent: resp.data?.audioContent || "", raw: resp.data };
    }

    if (!client) {
      throw new Error(
        "Google TTS is not configured. Set GOOGLE_APPLICATION_CREDENTIALS or GOOGLE_CLOUD_TTS_API_KEY."
      );
    }

    const [resp] = await client.synthesizeSpeech({
      input: { text: inputText },
      voice: { languageCode, name: voiceName },
      audioConfig: { audioEncoding: "MP3", speakingRate },
    });

    const audioContent = resp.audioContent
      ? Buffer.from(resp.audioContent).toString("base64")
      : "";

    return { audioContent, raw: resp };
  }

  return { synthesize };
}

module.exports = { createGoogleTtsService };
