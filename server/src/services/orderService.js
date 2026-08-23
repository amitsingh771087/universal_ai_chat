import mongoose from "mongoose";
import Order, { ORDER_STATUS_TRANSITIONS } from "../models/Order.js";
import Customer from "../models/Customer.js";
import Product from "../models/Product.js";
import { generateBusinessId } from "../utils/idGenerator.js";

export class OrderServiceError extends Error {}

export async function resolveCustomerByName(name) {
  if (!name) return null;
  const parts = name.trim().split(/\s+/);
  const query = {
    isDeleted: false,
    $or: [
      { firstName: new RegExp(`^${parts[0]}$`, "i") },
      { lastName: new RegExp(`^${parts[parts.length - 1]}$`, "i") },
    ],
  };
  return Customer.findOne(query);
}

export async function resolveProductByName(name) {
  if (!name) return null;
  return Product.findOne({ isDeleted: false, name: new RegExp(name, "i") });
}

/**
 * Builds a priced, unsaved order preview from loosely-structured fields
 * (customerName, productName, quantity, amount). Used to render the
 * confirmation card before anything is written to the database.
 */
export async function previewOrder({ customerName, productName, quantity = 1, amount }) {
  const customer = await resolveCustomerByName(customerName);
  if (!customer) {
    throw new OrderServiceError(`No customer found matching "${customerName}"`);
  }

  let items = [];
  let subtotal = 0;

  if (productName) {
    const product = await resolveProductByName(productName);
    if (!product) throw new OrderServiceError(`No product found matching "${productName}"`);
    if (product.inventory.stockQuantity < quantity) {
      throw new OrderServiceError(`Insufficient stock for "${product.name}" (available: ${product.inventory.stockQuantity})`);
    }
    const unitPrice = product.pricing.sellingPrice;
    const lineTotal = unitPrice * quantity;
    items.push({
      productId: product._id,
      sku: product.sku,
      productName: product.name,
      quantity,
      unitPrice,
      discount: 0,
      tax: Math.round((lineTotal * product.tax.taxPercentage) / 100),
      total: lineTotal,
    });
    subtotal = lineTotal;
  } else if (amount) {
    subtotal = amount;
  } else {
    throw new OrderServiceError("Either a product or an amount is required to create an order");
  }

  const tax = items.length ? items.reduce((s, i) => s + i.tax, 0) : Math.round(subtotal * 0.18);
  const totalAmount = subtotal + tax;

  return {
    customer,
    items,
    pricing: { subtotal, discount: 0, tax, shippingFee: 0, totalAmount, currency: "INR" },
  };
}

export async function createOrderFromPreview(preview, { userId = "demo-user" } = {}) {
  const session = await mongoose.startSession();
  try {
    let order;
    await session.withTransaction(async () => {
      const orderId = await generateBusinessId("ORD");

      order = (
        await Order.create(
          [
            {
              orderId,
              customerId: preview.customer._id,
              customerName: `${preview.customer.firstName} ${preview.customer.lastName || ""}`.trim(),
              city: preview.customer.address?.city || null,
              items: preview.items,
              pricing: preview.pricing,
              shippingAddress: preview.customer.address,
              billingAddress: preview.customer.address,
              paymentStatus: "pending",
              orderStatus: "pending",
              source: "ai_chat",
              createdBy: userId,
            },
          ],
          { session }
        )
      )[0];

      // Reduce stock for each item
      for (const item of preview.items) {
        await Product.updateOne(
          { _id: item.productId },
          { $inc: { "inventory.stockQuantity": -item.quantity } },
          { session }
        );
      }

      // Update customer stats
      await Customer.updateOne(
        { _id: preview.customer._id },
        { $inc: { totalOrders: 1, totalSpent: preview.pricing.totalAmount } },
        { session }
      );
    });
    return order;
  } finally {
    session.endSession();
  }
}

export function isValidTransition(fromStatus, toStatus) {
  const allowed = ORDER_STATUS_TRANSITIONS[fromStatus] || [];
  return allowed.includes(toStatus);
}

export async function updateOrderStatus(orderId, newStatus, { userId = "demo-user" } = {}) {
  const order = await Order.findOne({ orderId, isDeleted: false });
  if (!order) throw new OrderServiceError(`Order ${orderId} not found`);

  if (!isValidTransition(order.orderStatus, newStatus)) {
    throw new OrderServiceError(
      `Cannot change order ${orderId} from "${order.orderStatus}" to "${newStatus}"`
    );
  }

  order.orderStatus = newStatus;
  order.updatedBy = userId;
  if (newStatus === "cancelled") {
    order.cancellation = { isCancelled: true, reason: "Cancelled via AI chat", cancelledAt: new Date() };
  }
  await order.save();
  return order;
}
