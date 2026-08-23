import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Payment from "../models/Payment.js";

const PAID_STATUSES = ["paid", "partially_refunded"];

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfThisMonth() {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
}

const notCancelled = { orderStatus: { $ne: "cancelled" }, isDeleted: false };

export async function getTotalRevenue() {
  const [result] = await Order.aggregate([
    { $match: { ...notCancelled, paymentStatus: { $in: PAID_STATUSES } } },
    { $group: { _id: null, total: { $sum: "$pricing.totalAmount" }, count: { $sum: 1 } } },
  ]);
  return { metric: "totalRevenue", value: result?.total || 0, orderCount: result?.count || 0 };
}

export async function getRevenueByCity(city = null) {
  const match = { ...notCancelled, paymentStatus: { $in: PAID_STATUSES } };
  if (city) match.city = new RegExp(`^${city}$`, "i");

  const rows = await Order.aggregate([
    { $match: match },
    { $group: { _id: "$city", value: { $sum: "$pricing.totalAmount" } } },
    { $sort: { value: -1 } },
    { $project: { _id: 0, label: "$_id", value: 1 } },
  ]);
  return rows;
}

export async function getRevenueByRegion() {
  const rows = await Order.aggregate([
    { $match: { ...notCancelled, paymentStatus: { $in: PAID_STATUSES } } },
    {
      $lookup: {
        from: "customers",
        localField: "customerId",
        foreignField: "_id",
        as: "customer",
      },
    },
    { $unwind: "$customer" },
    { $group: { _id: "$customer.region", value: { $sum: "$pricing.totalAmount" } } },
    { $sort: { value: -1 } },
    { $project: { _id: 0, label: "$_id", value: 1 } },
  ]);
  return rows;
}

export async function getRevenueByMonth() {
  const rows = await Order.aggregate([
    { $match: { ...notCancelled, paymentStatus: { $in: PAID_STATUSES } } },
    {
      $group: {
        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        value: { $sum: "$pricing.totalAmount" },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
    {
      $project: {
        _id: 0,
        label: {
          $concat: [
            { $arrayElemAt: [["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], "$_id.month"] },
            " ",
            { $toString: "$_id.year" },
          ],
        },
        value: 1,
      },
    },
  ]);
  return rows;
}

export async function getOrdersByStatus() {
  const rows = await Order.aggregate([
    { $match: { isDeleted: false } },
    { $group: { _id: "$orderStatus", value: { $sum: 1 } } },
    { $project: { _id: 0, label: "$_id", value: 1 } },
    { $sort: { value: -1 } },
  ]);
  return rows;
}

export async function getOrdersByCity() {
  const rows = await Order.aggregate([
    { $match: { isDeleted: false } },
    { $group: { _id: "$city", value: { $sum: 1 } } },
    { $project: { _id: 0, label: "$_id", value: 1 } },
    { $sort: { value: -1 } },
  ]);
  return rows;
}

export async function getTopProducts(limit = 5) {
  const rows = await Order.aggregate([
    { $match: notCancelled },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.productId",
        productName: { $first: "$items.productName" },
        unitsSold: { $sum: "$items.quantity" },
        revenue: { $sum: "$items.total" },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: limit },
    { $project: { _id: 0, productName: 1, unitsSold: 1, revenue: 1 } },
  ]);
  return rows;
}

export async function getTopCustomers(limit = 5) {
  const rows = await Order.aggregate([
    { $match: { ...notCancelled, paymentStatus: { $in: PAID_STATUSES } } },
    {
      $group: {
        _id: "$customerId",
        customerName: { $first: "$customerName" },
        totalSpent: { $sum: "$pricing.totalAmount" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { totalSpent: -1 } },
    { $limit: limit },
    { $project: { _id: 0, customerName: 1, totalSpent: 1, orders: 1 } },
  ]);
  return rows;
}

export async function getAverageOrderValue() {
  const [result] = await Order.aggregate([
    { $match: { ...notCancelled, paymentStatus: { $in: PAID_STATUSES } } },
    { $group: { _id: null, avg: { $avg: "$pricing.totalAmount" }, count: { $sum: 1 } } },
  ]);
  return { metric: "averageOrderValue", value: Math.round(result?.avg || 0), orderCount: result?.count || 0 };
}

export async function getLowStockProducts() {
  const rows = await Product.aggregate([
    { $match: { isDeleted: false } },
    { $match: { $expr: { $lte: ["$inventory.stockQuantity", "$inventory.lowStockThreshold"] } } },
    {
      $project: {
        _id: 0,
        productId: 1,
        name: 1,
        sku: 1,
        stockQuantity: "$inventory.stockQuantity",
        lowStockThreshold: "$inventory.lowStockThreshold",
      },
    },
    { $sort: { stockQuantity: 1 } },
  ]);
  return rows;
}

export async function getPaymentSummary() {
  const rows = await Payment.aggregate([
    { $group: { _id: "$status", value: { $sum: 1 }, amount: { $sum: "$amount" } } },
    { $project: { _id: 0, label: "$_id", value: 1, amount: 1 } },
  ]);
  return rows;
}

export async function getOrderCount(period = "today") {
  const match = { isDeleted: false };
  if (period === "today") match.createdAt = { $gte: startOfToday() };
  if (period === "this_month") match.createdAt = { $gte: startOfThisMonth() };

  const count = await Order.countDocuments(match);

  // simple day-over-day comparison for the "+X% from yesterday" style card
  let changeLabel = null;
  if (period === "today") {
    const yesterdayStart = new Date(startOfToday());
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);
    const yesterdayCount = await Order.countDocuments({
      isDeleted: false,
      createdAt: { $gte: yesterdayStart, $lt: startOfToday() },
    });
    if (yesterdayCount > 0) {
      const pct = (((count - yesterdayCount) / yesterdayCount) * 100).toFixed(1);
      changeLabel = `${pct > 0 ? "+" : ""}${pct}% from yesterday`;
    }
  }

  return { metric: "orderCount", value: count, changeLabel, period };
}

export async function getDashboardSummary() {
  const [revenue, orderCount, lowStock] = await Promise.all([
    getTotalRevenue(),
    getOrderCount("this_month"),
    getLowStockProducts(),
  ]);
  return {
    totalRevenue: revenue.value,
    ordersThisMonth: orderCount.value,
    lowStockCount: lowStock.length,
  };
}
