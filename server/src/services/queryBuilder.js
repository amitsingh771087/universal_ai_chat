import Order from "../models/Order.js";
import Customer from "../models/Customer.js";
import Product from "../models/Product.js";
import Payment from "../models/Payment.js";
import { isOperationAllowed } from "./contextLoader.js";

const MODELS = {
  orders: Order,
  customers: Customer,
  products: Product,
  payments: Payment,
};

class QueryBuilderError extends Error {}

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

/**
 * Translates a validated, whitelisted intent.filters object into a Mongo
 * filter document. Only fields we explicitly recognize per-entity are
 * ever translated - anything unrecognized is silently ignored rather
 * than passed through, so the AI/rules layer can never inject arbitrary
 * Mongo operators.
 */
function buildOrderFilter(filters = {}) {
  const q = { isDeleted: false };
  if (filters.city) q.city = new RegExp(`^${filters.city}$`, "i");
  if (filters.orderStatus) q.orderStatus = filters.orderStatus;
  if (filters.paymentStatus) q.paymentStatus = filters.paymentStatus;
  if (filters.period === "today") q.createdAt = { $gte: startOfToday() };
  if (filters.period === "this_month") q.createdAt = { $gte: startOfThisMonth() };
  return q;
}

function buildCustomerFilter(filters = {}) {
  const q = { isDeleted: false };
  if (filters.city) q["address.city"] = new RegExp(`^${filters.city}$`, "i");
  if (filters.region) q.region = filters.region;
  if (filters.name) {
    const parts = filters.name.trim().split(/\s+/);
    q.$or = [
      { firstName: new RegExp(parts[0], "i") },
      { lastName: new RegExp(parts[parts.length - 1], "i") },
    ];
  }
  return q;
}

function buildProductFilter(filters = {}) {
  const q = { isDeleted: false };
  if (filters.maxPrice) q["pricing.sellingPrice"] = { $lte: Number(filters.maxPrice) };
  if (filters.minPrice) q["pricing.sellingPrice"] = { ...(q["pricing.sellingPrice"] || {}), $gte: Number(filters.minPrice) };
  if (filters.category) q.categoryId = filters.category;
  if (filters.lowStock) {
    q.$expr = { $lte: ["$inventory.stockQuantity", "$inventory.lowStockThreshold"] };
  }
  return q;
}

function buildPaymentFilter(filters = {}) {
  const q = {};
  if (filters.status) q.status = filters.status;
  if (filters.method) q.method = filters.method;
  return q;
}

const FILTER_BUILDERS = {
  orders: buildOrderFilter,
  customers: buildCustomerFilter,
  products: buildProductFilter,
  payments: buildPaymentFilter,
};

export async function buildFindQuery(entity, intent, projectContext) {
  if (!MODELS[entity]) throw new QueryBuilderError(`Unknown entity "${entity}"`);
  if (projectContext && !isOperationAllowed(projectContext, entity, "find")) {
    throw new QueryBuilderError(`Operation "find" is not allowed for "${entity}" in this project`);
  }

  const Model = MODELS[entity];
  const filterFn = FILTER_BUILDERS[entity] || (() => ({}));
  const mongoFilter = filterFn(intent.filters || {});
  const limit = Math.min(intent.limit || 20, 200);

  const sort = {};
  if (intent.sort && Object.keys(intent.sort).length) {
    for (const [field, dir] of Object.entries(intent.sort)) {
      sort[field] = dir === "asc" ? 1 : -1;
    }
  } else {
    sort.createdAt = -1;
  }

  const query = Model.find(mongoFilter).sort(sort).limit(limit).lean();

  if (entity === "orders") query.populate("customerId", "firstName lastName");
  if (entity === "products") query.populate("categoryId", "name");

  return query;
}

export { QueryBuilderError, MODELS };
