import { Router } from "express";
import Project from "../models/Project.js";
import { requireDb } from "../middleware/errorHandler.js";
import { loadProjectContext } from "../services/contextLoader.js";
import { getAIStatus } from "../services/aiService.js";

const router = Router();

router.get("/", requireDb, async (req, res, next) => {
  try {
    const projects = await Project.find({ status: "active" }).lean();
    res.json({ success: true, data: projects });
  } catch (err) {
    next(err);
  }
});

router.get("/:id/context", requireDb, async (req, res, next) => {
  try {
    const context = await loadProjectContext(req.params.id);
    if (!context) return res.status(404).json({ success: false, message: "Project not found" });
    const aiStatus = await getAIStatus();
    res.json({ success: true, data: { ...context, aiStatus } });
  } catch (err) {
    next(err);
  }
});

export default router;
