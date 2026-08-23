import { buildFindQuery, QueryBuilderError } from "./queryBuilder.js";
import * as analytics from "./analyticsService.js";
import * as orderService from "./orderService.js";
import { recordAudit } from "./auditService.js";
import {
  formatTable,
  formatChart,
  formatCard,
  formatText,
  formatConfirmation,
  formatClarification,
  formatError,
} from "./responseFormatter.js";

const CHART_METRICS = new Set(["revenueByCity", "revenueByRegion", "revenueByMonth"]);
const TABLE_METRICS = new Set(["topProducts", "topCustomers", "lowStock", "paymentSummary", "ordersByStatus", "ordersByCity"]);
const CARD_METRICS = new Set(["totalRevenue", "averageOrderValue", "orderCount"]);

function currency(n) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

async function runAnalytics(intent) {
  const metric = intent.analyticsMetric;
  switch (metric) {
    case "revenueByCity": {
      const city = intent.filters?.city;
      const rows = await analytics.getRevenueByCity(city);
      if (city && intent.responseType === "card") {
        const value = rows[0]?.value || 0;
        return formatCard(`Revenue in ${city} this month`, `${city} Revenue`, currency(value));
      }
      return formatChart("bar_chart", "Revenue by city", "Revenue by City", rows);
    }
    case "revenueByRegion": {
      const rows = await analytics.getRevenueByRegion();
      return formatChart("bar_chart", "Revenue by region", "Revenue by Region", rows);
    }
    case "revenueByMonth": {
      const rows = await analytics.getRevenueByMonth();
      return formatChart("line_chart", "Monthly revenue", "Monthly Revenue", rows);
    }
    case "totalRevenue": {
      const { value } = await analytics.getTotalRevenue();
      return formatCard("Total revenue", "Total Revenue", currency(value));
    }
    case "averageOrderValue": {
      const { value } = await analytics.getAverageOrderValue();
      return formatCard("Average order value", "Average Order Value", currency(value));
    }
    case "topProducts": {
      const rows = await analytics.getTopProducts(intent.limit || 5);
      return formatTable(`Top ${rows.length} products by revenue`, rows);
    }
    case "topCustomers": {
      const rows = await analytics.getTopCustomers(intent.limit || 5);
      return formatTable(`Top ${rows.length} customers by spend`, rows);
    }
    case "orderCount": {
      const period = intent.filters?.period || "today";
      const { value, changeLabel } = await analytics.getOrderCount(period);
      const label = period === "today" ? "Today's Orders" : "Orders This Month";
      return formatCard(`${label}: ${value}`, label, value, changeLabel);
    }
    default:
      return formatError(`Unknown analytics metric "${metric}"`);
  }
}

async function runQuery(intent, projectContext) {
  const entity = intent.entity;

  if (entity === "products" && intent.filters?.lowStock) {
    const rows = await analytics.getLowStockProducts();
    return formatTable("Products running low on stock", rows);
  }

  try {
    const rows = await buildFindQuery(entity, intent, projectContext);
    const results = await rows;
    return formatTable(`Found ${results.length} ${entity}`, results, { entity, source: "mongodb" });
  } catch (err) {
    if (err instanceof QueryBuilderError) {
      return formatError(err.message);
    }
    throw err;
  }
}

async function runCreateOrder(intent, { userId, projectId, sessionId }) {
  const fields = intent.fields || {};
  try {
    const preview = await orderService.previewOrder({
      customerName: fields.customerName,
      productName: fields.productName,
      quantity: Number(fields.quantity) || 1,
      amount: fields.amount ? Number(fields.amount) : null,
    });

    return formatConfirmation(
      `Please confirm: order for ${preview.customer.firstName} ${preview.customer.lastName || ""} totaling ${currency(
        preview.pricing.totalAmount
      )}.`,
      {
        type: "create_order",
        entity: "orders",
        fields,
        preview: {
          customerName: `${preview.customer.firstName} ${preview.customer.lastName || ""}`.trim(),
          customerId: preview.customer.customerId,
          items: preview.items,
          pricing: preview.pricing,
        },
      }
    );
  } catch (err) {
    await recordAudit({
      userId,
      projectId,
      sessionId,
      action: "create_order",
      intent: "create_record",
      entity: "orders",
      parameters: fields,
      source: "ai",
      status: "failed",
      errorMessage: err.message,
    });
    return formatError(err.message);
  }
}

async function runUpdateOrderStatus(intent, { userId, projectId, sessionId }) {
  const orderId = intent.recordId;
  const newStatus = intent.fields?.orderStatus;
  return formatConfirmation(
    `Please confirm: change order ${orderId} to "${newStatus}".`,
    { type: "update_order_status", entity: "orders", recordId: orderId, fields: { orderStatus: newStatus } }
  );
}

/**
 * Executes a previously-confirmed action. Called only after the user
 * clicks Confirm in the UI - never on the first pass through the router.
 */
export async function executeConfirmedAction(action, { userId, projectId, sessionId }) {
  const start = Date.now();
  try {
    if (action.type === "create_order") {
      const preview = await orderService.previewOrder({
        customerName: action.fields.customerName,
        productName: action.fields.productName,
        quantity: Number(action.fields.quantity) || 1,
        amount: action.fields.amount ? Number(action.fields.amount) : null,
      });
      const order = await orderService.createOrderFromPreview(preview, { userId });

      await recordAudit({
        userId,
        projectId,
        sessionId,
        action: "create_order",
        intent: "create_record",
        entity: "orders",
        entityId: order.orderId,
        parameters: action.fields,
        source: "ai",
        confirmationRequired: true,
        confirmationStatus: "confirmed",
        status: "success",
        executionTimeMs: Date.now() - start,
      });

      return formatText(
        `Order ${order.orderId} created successfully for ${currency(order.pricing.totalAmount)}.`,
        { entity: "orders", entityId: order.orderId }
      );
    }

    if (action.type === "update_order_status") {
      const order = await orderService.updateOrderStatus(action.recordId, action.fields.orderStatus, { userId });

      await recordAudit({
        userId,
        projectId,
        sessionId,
        action: "update_order_status",
        intent: "update_record",
        entity: "orders",
        entityId: order.orderId,
        parameters: action.fields,
        source: "ai",
        confirmationRequired: true,
        confirmationStatus: "confirmed",
        status: "success",
        executionTimeMs: Date.now() - start,
      });

      return formatText(`Order ${order.orderId} has been updated to "${order.orderStatus}".`, {
        entity: "orders",
        entityId: order.orderId,
      });
    }

    return formatError(`Unknown confirmed action type "${action.type}"`);
  } catch (err) {
    await recordAudit({
      userId,
      projectId,
      sessionId,
      action: action.type,
      entity: action.entity,
      entityId: action.recordId || null,
      parameters: action.fields,
      source: "ai",
      confirmationRequired: true,
      confirmationStatus: "confirmed",
      status: "failed",
      errorMessage: err.message,
      executionTimeMs: Date.now() - start,
    });
    return formatError(err.message);
  }
}

/**
 * Main dispatch entrypoint for a fresh (non-confirmed) intent.
 */
export async function dispatchIntent(intent, ctx) {
  switch (intent.intent) {
    case "query_data":
      return runQuery(intent, ctx.projectContext);
    case "analytics":
      return runAnalytics(intent);
    case "create_record":
      if (intent.entity === "orders") return runCreateOrder(intent, ctx);
      return formatError(`Creating "${intent.entity}" is not yet supported.`);
    case "update_record":
      if (intent.entity === "orders" && intent.fields?.orderStatus) {
        return runUpdateOrderStatus(intent, ctx);
      }
      return formatError("This update is not yet supported.");
    case "clarification":
      return formatClarification(intent.clarificationQuestion, {
        entity: intent.entity,
        recordId: intent.recordId || null,
        collected: intent.fields || {},
        missingFields: intent.missingFields || [],
      });
    case "help":
      return formatText(
        "You can ask me things like: \"Show today's orders\", \"Show revenue by city\", " +
          "\"Which products are low in stock?\", \"Create an order for Amit Singh for ₹5000\", " +
          "or \"Change order ORD-2026-000102 to shipped\"."
      );
    default:
      return formatError(
        "I couldn't determine what you want to do. Try asking about orders, customers, products, or analytics."
      );
  }
}
