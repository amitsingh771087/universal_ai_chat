import { Router } from "express";
import { requireDb } from "../middleware/errorHandler.js";

/**
 * Builds standard REST CRUD routes for a Mongoose model. Used for the
 * conventional dashboard-style endpoints (as opposed to the AI chat path,
 * which goes through the safe query builder instead).
 */
export function buildCrudRouter(Model, { searchableFields = [], populate = [] } = {}) {
  const router = Router();

  router.get("/", requireDb, async (req, res, next) => {
    try {
      const { page = 1, pageSize = 20, search, ...filters } = req.query;
      const query = { isDeleted: false };

      if (search && searchableFields.length) {
        query.$or = searchableFields.map((f) => ({ [f]: new RegExp(search, "i") }));
      }
      for (const [k, v] of Object.entries(filters)) {
        if (v) query[k] = v;
      }

      const limit = Math.min(Number(pageSize) || 20, 100);
      const skip = (Math.max(Number(page), 1) - 1) * limit;

      let cursor = Model.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);
      for (const p of populate) cursor = cursor.populate(p);

      const [items, total] = await Promise.all([cursor.lean(), Model.countDocuments(query)]);
      res.json({ success: true, data: items, pagination: { page: Number(page), pageSize: limit, total } });
    } catch (err) {
      next(err);
    }
  });

  router.get("/:id", requireDb, async (req, res, next) => {
    try {
      let cursor = Model.findOne({ _id: req.params.id, isDeleted: false });
      for (const p of populate) cursor = cursor.populate(p);
      const item = await cursor;
      if (!item) return res.status(404).json({ success: false, message: "Not found" });
      res.json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  });

  router.post("/", requireDb, async (req, res, next) => {
    try {
      const item = await Model.create(req.body);
      res.status(201).json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  });

  router.put("/:id", requireDb, async (req, res, next) => {
    try {
      const item = await Model.findOneAndUpdate(
        { _id: req.params.id, isDeleted: false },
        { $set: req.body },
        { new: true }
      );
      if (!item) return res.status(404).json({ success: false, message: "Not found" });
      res.json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  });

  router.delete("/:id", requireDb, async (req, res, next) => {
    try {
      const item = await Model.findOneAndUpdate(
        { _id: req.params.id },
        { $set: { isDeleted: true } },
        { new: true }
      );
      if (!item) return res.status(404).json({ success: false, message: "Not found" });
      res.json({ success: true, message: "Deleted" });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
