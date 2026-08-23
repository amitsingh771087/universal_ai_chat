import axios from "axios";
import { buildSystemPrompt } from "../prompts/systemPrompt.js";

const MODEL = process.env.OLLAMA_MODEL || "llama3.1";

export async function isAvailable() {
  const url = process.env.OLLAMA_URL;
  if (!url) return false;
  try {
    await axios.get(`${url}/api/tags`, { timeout: 2000 });
    return true;
  } catch {
    return false;
  }
}

export async function getIntent(message, projectContext) {
  const url = process.env.OLLAMA_URL || "http://localhost:11434";

  const { data } = await axios.post(
    `${url}/api/generate`,
    {
      model: MODEL,
      prompt: `${buildSystemPrompt(projectContext)}\n\nUser message: "${message}"`,
      format: "json",
      stream: false,
    },
    { timeout: 20000 }
  );

  if (!data?.response) throw new Error("Empty response from Ollama");
  return JSON.parse(data.response);
}
