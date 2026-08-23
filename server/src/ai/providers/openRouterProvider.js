import axios from "axios";
import { buildSystemPrompt } from "../prompts/systemPrompt.js";

const MODEL = process.env.OPENROUTER_MODEL || "meta-llama/llama-3.1-8b-instruct:free";

export async function isAvailable() {
  return Boolean(process.env.OPENROUTER_API_KEY);
}

export async function getIntent(message, projectContext) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY not configured");

  const { data } = await axios.post(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      model: MODEL,
      response_format: { type: "json_object" },
      temperature: 0.2,
      messages: [
        { role: "system", content: buildSystemPrompt(projectContext) },
        { role: "user", content: message },
      ],
    },
    {
      headers: { Authorization: `Bearer ${apiKey}` },
      timeout: 15000,
    }
  );

  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("Empty response from OpenRouter");
  return JSON.parse(text);
}
