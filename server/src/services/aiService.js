import * as gemini from "../ai/providers/geminiProvider.js";
import * as openRouter from "../ai/providers/openRouterProvider.js";
import * as ollama from "../ai/providers/ollamaProvider.js";
import { runRulesEngine } from "../ai/providers/rulesProvider.js";
import { validateIntent } from "../ai/schemas/intentSchema.js";

const PROVIDERS = {
  gemini,
  openrouter: openRouter,
  ollama,
};

/**
 * Returns { rawIntent, source, providerUsed }.
 * source is "ai" or "rules". If AI is configured but fails or returns an
 * invalid shape, this transparently falls back to the rules engine so the
 * app never breaks for the user.
 */
export async function getStructuredIntent(message, projectContext, sessionContext = {}) {
  const configured = (process.env.AI_PROVIDER || "rules").toLowerCase();

  if (configured !== "rules" && PROVIDERS[configured]) {
    const provider = PROVIDERS[configured];
    try {
      const available = await provider.isAvailable();
      if (available) {
        const raw = await provider.getIntent(message, projectContext);
        const validated = validateIntent(raw);
        if (validated.ok) {
          return { intent: validated.intent, source: "ai", providerUsed: configured };
        }
        console.warn(`[aiService] ${configured} returned invalid intent shape, falling back to rules`);
      } else {
        console.warn(`[aiService] ${configured} not available (no key / unreachable), falling back to rules`);
      }
    } catch (err) {
      console.warn(`[aiService] ${configured} failed: ${err.message}. Falling back to rules.`);
    }
  }

  const rulesRaw = runRulesEngine(message, sessionContext);
  const validated = validateIntent(rulesRaw);
  if (!validated.ok) {
    return {
      intent: { intent: "unknown", responseType: "error", confidence: 0 },
      source: "rules",
      providerUsed: "rules",
    };
  }
  return { intent: validated.intent, source: "rules", providerUsed: "rules" };
}

export async function getAIStatus() {
  const configured = (process.env.AI_PROVIDER || "rules").toLowerCase();
  if (configured === "rules") {
    return { provider: "rules", status: "active", mode: "Rules Fallback" };
  }
  const provider = PROVIDERS[configured];
  if (!provider) return { provider: configured, status: "unknown", mode: "Rules Fallback" };
  const available = await provider.isAvailable().catch(() => false);
  return {
    provider: configured,
    status: available ? "connected" : "offline",
    mode: available ? "AI Enabled" : "Rules Fallback",
  };
}
