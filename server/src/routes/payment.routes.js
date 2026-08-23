import { Router } from "express";
import Payment from "../models/Payment.js";
import { requireDb } from "../middleware/errorHandler.js";

const router = Router();

router.get("/", requireDb, async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const items = await Payment.find(query).sort({ createdAt: -1 }).limit(200).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", requireDb, async (req, res, next) => {
  try {
    const item = await Payment.findById(req.params.id).lean();
    if (!item) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
});

export default router;
