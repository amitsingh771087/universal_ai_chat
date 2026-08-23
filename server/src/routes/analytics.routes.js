import { Router } from "express";
import { requireDb } from "../middleware/errorHandler.js";
import * as analytics from "../services/analyticsService.js";

const router = Router();
const wrap = (fn) => async (req, res, next) => {
  try {
    res.json({ success: true, data: await fn(req) });
  } catch (err) {
    next(err);
  }
};

router.get("/dashboard", requireDb, wrap(() => analytics.getDashboardSummary()));
router.get("/revenue", requireDb, wrap(() => analytics.getTotalRevenue()));
router.get("/revenue-by-city", requireDb, wrap((req) => analytics.getRevenueByCity(req.query.city)));
router.get("/revenue-by-region", requireDb, wrap(() => analytics.getRevenueByRegion()));
router.get("/revenue-by-month", requireDb, wrap(() => analytics.getRevenueByMonth()));
router.get("/orders-by-status", requireDb, wrap(() => analytics.getOrdersByStatus()));
router.get("/orders-by-city", requireDb, wrap(() => analytics.getOrdersByCity()));
router.get("/top-products", requireDb, wrap((req) => analytics.getTopProducts(Number(req.query.limit) || 5)));
router.get("/top-customers", requireDb, wrap((req) => analytics.getTopCustomers(Number(req.query.limit) || 5)));
router.get("/average-order-value", requireDb, wrap(() => analytics.getAverageOrderValue()));
router.get("/low-stock", requireDb, wrap(() => analytics.getLowStockProducts()));
router.get("/payment-summary", requireDb, wrap(() => analytics.getPaymentSummary()));

export default router;
