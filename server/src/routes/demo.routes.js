import { Router } from "express";
import { requireDb } from "../middleware/errorHandler.js";
import { seedDatabase } from "../seed/seedDatabase.js";

const router = Router();

router.post("/reset", requireDb, async (req, res, next) => {
  if ((process.env.DEMO_MODE || "true").toLowerCase() !== "true") {
    return res.status(403).json({ success: false, message: "Demo reset is disabled outside demo mode." });
  }
  try {
    await seedDatabase({ silent: true });
    res.json({ success: true, message: "Demo data reset successfully." });
  } catch (err) {
    next(err);
  }
});

export default router;
