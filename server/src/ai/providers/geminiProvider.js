import axios from "axios";
import { buildSystemPrompt } from "../prompts/systemPrompt.js";

const MODEL = "gemini-1.5-flash";

export async function isAvailable() {
  return Boolean(process.env.GEMINI_API_KEY);
}

export async function getIntent(message, projectContext) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not configured");

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`;
  const systemPrompt = buildSystemPrompt(projectContext);

  const { data } = await axios.post(
    url,
    {
      contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\nUser message: "${message}"` }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
    },
    { timeout: 15000 }
  );

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty response from Gemini");
  return JSON.parse(text);
}
