import { z } from "zod";

export const INTENT_TYPES = [
  "query_data",
  "analytics",
  "create_record",
  "update_record",
  "delete_record",
  "run_function",
  "run_workflow",
  "help",
  "unknown",
  "clarification",
];

export const RESPONSE_TYPES = [
  "text",
  "table",
  "bar_chart",
  "line_chart",
  "pie_chart",
  "card",
  "confirmation",
  "clarification",
  "error",
];

// This is the ONLY shape the AI/rules layer is allowed to hand to the backend.
// Nothing downstream ever accepts a raw query string or raw Mongo operator from the model.
export const intentSchema = z.object({
  intent: z.enum(INTENT_TYPES),
  entity: z.string().nullable().optional(),
  operation: z.enum(["find", "findOne", "aggregate", "create", "update", "delete", "custom"]).nullable().optional(),
  analyticsMetric: z.string().nullable().optional(),
  filters: z.record(z.any()).optional().default({}),
  fields: z.record(z.any()).optional().default({}), // for create/update payloads
  recordId: z.string().nullable().optional(),
  sort: z.record(z.enum(["asc", "desc"])).optional().default({}),
  limit: z.number().int().positive().max(500).optional().default(20),
  responseType: z.enum(RESPONSE_TYPES).optional().default("table"),
  confidence: z.number().min(0).max(1).optional().default(0.5),
  clarificationQuestion: z.string().nullable().optional(),
  missingFields: z.array(z.string()).optional().default([]),
  functionName: z.string().nullable().optional(),
});

export function validateIntent(raw) {
  const result = intentSchema.safeParse(raw);
  if (!result.success) {
    return { ok: false, error: result.error.flatten() };
  }
  return { ok: true, intent: result.data };
}
