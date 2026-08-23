import AuditLog from "../models/AuditLog.js";
import { generateBusinessId } from "../utils/idGenerator.js";

export async function recordAudit({
  userId = "demo-user",
  projectId,
  sessionId = null,
  action,
  intent = null,
  entity = null,
  entityId = null,
  parameters = {},
  source = "ai",
  confirmationRequired = false,
  confirmationStatus = "not_required",
  status,
  errorMessage = null,
  executionTimeMs = null,
}) {
  const auditId = await generateBusinessId("AUD");
  return AuditLog.create({
    auditId,
    userId,
    projectId,
    sessionId,
    action,
    intent,
    entity,
    entityId,
    parameters,
    source,
    confirmationRequired,
    confirmationStatus,
    status,
    errorMessage,
    executionTimeMs,
  });
}
