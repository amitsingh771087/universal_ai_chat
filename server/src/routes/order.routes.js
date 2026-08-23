import { Router } from "express";
import Order from "../models/Order.js";
import { requireDb } from "../middleware/errorHandler.js";
import * as orderService from "../services/orderService.js";

const router = Router();

router.get("/", requireDb, async (req, res, next) => {
  try {
    const { status, city, page = 1, pageSize = 20 } = req.query;
    const query = { isDeleted: false };
    if (status) query.orderStatus = status;
    if (city) query.city = new RegExp(`^${city}$`, "i");

    const limit = Math.min(Number(pageSize) || 20, 100);
    const skip = (Math.max(Number(page), 1) - 1) * limit;

    const [items, total] = await Promise.all([
      Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("customerId", "firstName lastName").lean(),
      Order.countDocuments(query),
    ]);
    res.json({ success: true, data: items, pagination: { page: Number(page), pageSize: limit, total } });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", requireDb, async (req, res, next) => {
  try {
    const item = await Order.findOne({ orderId: req.params.id, isDeleted: false }).populate(
      "customerId",
      "firstName lastName email"
    );
    if (!item) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
});

router.post("/", requireDb, async (req, res, next) => {
  try {
    const preview = await orderService.previewOrder(req.body);
    const order = await orderService.createOrderFromPreview(preview);
    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireDb, async (req, res, next) => {
  try {
    if (req.body.orderStatus) {
      const order = await orderService.updateOrderStatus(req.params.id, req.body.orderStatus);
      return res.json({ success: true, data: order });
    }
    const order = await Order.findOneAndUpdate(
      { orderId: req.params.id, isDeleted: false },
      { $set: req.body },
      { new: true }
    );
    if (!order) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireDb, async (req, res, next) => {
  try {
    const order = await Order.findOneAndUpdate(
      { orderId: req.params.id },
      { $set: { isDeleted: true } },
      { new: true }
    );
    if (!order) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, message: "Deleted" });
  } catch (err) {
    next(err);
  }
});

export default router;
