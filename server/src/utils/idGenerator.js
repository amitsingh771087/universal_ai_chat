import Counter from "../models/Counter.js";

/**
 * Generates a sequential, human-readable business ID like ORD-2026-000102.
 * Uses an atomic findOneAndUpdate on a Counter collection so IDs stay
 * unique even under concurrent requests.
 */
export async function generateBusinessId(prefix) {
  const year = new Date().getFullYear();
  const key = `${prefix}-${year}`;

  const counter = await Counter.findOneAndUpdate(
    { key },
    { $inc: { seq: 1 } },
    { upsert: true, new: true }
  );

  const seq = String(counter.seq).padStart(6, "0");
  return `${prefix}-${year}-${seq}`;
}
