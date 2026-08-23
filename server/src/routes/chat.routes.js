import { Router } from "express";
import { z } from "zod";
import { validateBody } from "../middleware/validation.js";
import { requireDb } from "../middleware/errorHandler.js";
import {
  handleChatMessage,
  listSessions,
  getSession,
  deleteSession,
} from "../services/chatService.js";

const router = Router();

const chatBodySchema = z.object({
  message: z.string().min(1),
  sessionId: z.string().optional().nullable(),
  projectId: z.string(),
});

router.post("/", requireDb, validateBody(chatBodySchema), async (req, res, next) => {
  try {
    const { message, sessionId, projectId } = req.validatedBody;
    const result = await handleChatMessage({ message, sessionId, projectId });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get("/sessions", requireDb, async (req, res, next) => {
  try {
    const sessions = await listSessions();
    res.json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
});

router.get("/sessions/:sessionId", requireDb, async (req, res, next) => {
  try {
    const session = await getSession(req.params.sessionId);
    if (!session) return res.status(404).json({ success: false, message: "Session not found" });
    res.json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
});

router.delete("/sessions/:sessionId", requireDb, async (req, res, next) => {
  try {
    await deleteSession(req.params.sessionId);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
