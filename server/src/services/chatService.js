import { v4 as uuid } from "uuid";
import ChatSession from "../models/ChatSession.js";
import { loadProjectContext } from "./contextLoader.js";
import { getStructuredIntent } from "./aiService.js";
import { dispatchIntent, executeConfirmedAction } from "./actionDispatcher.js";

export async function getOrCreateSession({ sessionId, projectId, userId = "demo-user" }) {
  if (sessionId) {
    const existing = await ChatSession.findOne({ sessionId });
    if (existing) return existing;
  }
  return ChatSession.create({
    sessionId: uuid(),
    userId,
    projectId,
    title: "New chat",
  });
}

function pushMessage(session, message) {
  session.messages.push({ messageId: uuid(), createdAt: new Date(), ...message });
}

/**
 * Handles a single user message end-to-end:
 * understand -> load context -> route -> validate -> execute/confirm -> persist.
 */
export async function handleChatMessage({ message, sessionId, projectId, userId = "demo-user" }) {
  const start = Date.now();
  const session = await getOrCreateSession({ sessionId, projectId, userId });

  if (session.title === "New chat" && message.trim()) {
    session.title = message.trim().slice(0, 60);
  }

  pushMessage(session, { role: "user", content: message });

  const projectContext = await loadProjectContext(projectId);

  let result;

  // If a confirmation is pending and the user is confirming/cancelling
  const pending = session.pendingAction;
  const normalized = message.trim().toLowerCase();

  if (pending?.awaitingConfirmation && ["confirm", "yes", "cancel", "no"].includes(normalized)) {
    if (normalized === "confirm" || normalized === "yes") {
      result = await executeConfirmedAction(pending.action, { userId, projectId, sessionId: session.sessionId });
    } else {
      result = { success: true, responseType: "text", message: "Okay, cancelled that action." };
    }
    session.pendingAction = null;
  } else {
    const { intent, source } = await getStructuredIntent(message, projectContext, {
      pendingAction: pending?.clarification || null,
    });

    result = await dispatchIntent(intent, { projectId, userId, projectContext, sessionId: session.sessionId });

    if (result.responseType === "confirmation") {
      session.pendingAction = { awaitingConfirmation: true, action: result.action };
    } else if (result.responseType === "clarification") {
      session.pendingAction = { awaitingConfirmation: false, clarification: result.pendingAction };
    } else {
      session.pendingAction = null;
    }

    result.metadata = { ...(result.metadata || {}), intentSource: source, executionTimeMs: Date.now() - start };
  }

  // Persist everything the frontend needs to fully re-render this message later
  // (table/chart rows, chart title, card value, confirmation action, etc.) as one
  // bag under `data`, since ChatMessage.messageSchema only has a single Mixed field.
  const { message: _m, responseType: _rt, success: _s, metadata: _meta, ...renderableFields } = result;
  const storedData = Object.keys(renderableFields).length ? renderableFields : null;

  pushMessage(session, {
    role: "assistant",
    content: result.message,
    responseType: result.responseType,
    data: storedData,
    confidence: result.metadata?.confidence ?? null,
  });

  await session.save();

  return { ...result, sessionId: session.sessionId };
}

export async function listSessions(userId = "demo-user") {
  return ChatSession.find({ userId }).sort({ updatedAt: -1 }).select("sessionId title updatedAt status").lean();
}

export async function getSession(sessionId) {
  return ChatSession.findOne({ sessionId }).lean();
}

export async function deleteSession(sessionId) {
  return ChatSession.deleteOne({ sessionId });
}
