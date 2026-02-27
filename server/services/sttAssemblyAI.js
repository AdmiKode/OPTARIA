const axios = require("axios");

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function createAssemblyAIService({ apiKey }) {
  const client = axios.create({
    baseURL: "https://api.assemblyai.com/v2",
    headers: { authorization: apiKey, "content-type": "application/json" },
    timeout: 60_000,
  });

  async function transcribeFromUrl({ audioUrl, timeoutMs = 90_000 }) {
    const { data: created } = await client.post("/transcript", {
      audio_url: audioUrl,
    });

    const id = created?.id;
    if (!id) throw new Error("AssemblyAI: missing transcript id");

    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const { data } = await client.get(`/transcript/${id}`);
      if (data.status === "completed") {
        return { text: data.text || "", raw: data };
      }
      if (data.status === "error") {
        throw new Error(`AssemblyAI error: ${data.error || "unknown"}`);
      }
      await sleep(1200);
    }
    throw new Error("AssemblyAI timeout");
  }

  return { transcribeFromUrl };
}

module.exports = { createAssemblyAIService };

