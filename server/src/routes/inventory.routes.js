import { Router } from "express";
import Inventory from "../models/Inventory.js";
import { requireDb } from "../middleware/errorHandler.js";

const router = Router();

router.get("/", requireDb, async (req, res, next) => {
  try {
    const items = await Inventory.find({}).populate("productId", "name sku").populate("warehouseId", "name code").lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireDb, async (req, res, next) => {
  try {
    const item = await Inventory.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!item) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
});

export default router;
