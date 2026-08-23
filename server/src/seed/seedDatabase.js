import "dotenv/config";
import mongoose from "mongoose";
import bcryptLite from "crypto";
import { connectDB } from "../config/db.js";
import { generateBusinessId } from "../utils/idGenerator.js";

import User from "../models/User.js";
import Project from "../models/Project.js";
import Customer from "../models/Customer.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Warehouse from "../models/Warehouse.js";
import Inventory from "../models/Inventory.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import ChatSession from "../models/ChatSession.js";
import CustomFunction from "../models/CustomFunction.js";
import Workflow from "../models/Workflow.js";
import AuditLog from "../models/AuditLog.js";
import Counter from "../models/Counter.js";

const CITIES = ["Mumbai", "Pune", "Delhi", "Bangalore", "Hyderabad", "Ahmedabad", "Chennai", "Kolkata"];
const REGION_BY_CITY = {
  Mumbai: "West", Pune: "West", Ahmedabad: "West",
  Delhi: "North",
  Bangalore: "South", Hyderabad: "South", Chennai: "South",
  Kolkata: "East",
};
const REGIONS = ["North", "South", "East", "West", "Central"];
const FIRST_NAMES = ["Amit", "Priya", "Rahul", "Sneha", "Vikram", "Ananya", "Rohan", "Kavya", "Arjun", "Divya", "Karan", "Meera", "Suresh", "Neha", "Aditya", "Pooja", "Manish", "Ritu", "Sanjay", "Isha"];
const LAST_NAMES = ["Singh", "Sharma", "Patel", "Kumar", "Gupta", "Reddy", "Iyer", "Nair", "Joshi", "Mehta"];
const PRODUCT_TEMPLATES = [
  ["iPhone 15", "Mobiles", 65000, 79999],
  ["iPhone 14", "Mobiles", 55000, 69999],
  ["Samsung Galaxy S24", "Mobiles", 60000, 74999],
  ["OnePlus 12", "Mobiles", 45000, 59999],
  ["MacBook Air M2", "Laptops", 85000, 99999],
  ["Dell XPS 13", "Laptops", 75000, 94999],
  ["HP Pavilion 15", "Laptops", 40000, 54999],
  ["Lenovo ThinkPad", "Laptops", 60000, 79999],
  ["Sony WH-1000XM5", "Audio", 22000, 29999],
  ["boAt Airdopes 141", "Audio", 800, 1499],
  ["JBL Flip 6", "Audio", 8000, 11999],
  ["Apple Watch Series 9", "Wearables", 32000, 41999],
  ["Fitbit Charge 6", "Wearables", 12000, 15999],
  ["Samsung Galaxy Watch 6", "Wearables", 20000, 27999],
  ["Kindle Paperwhite", "Electronics", 10000, 13999],
  ["iPad Air", "Tablets", 48000, 59999],
  ["Samsung Galaxy Tab S9", "Tablets", 42000, 54999],
  ["Canon EOS R50", "Cameras", 55000, 69999],
  ["GoPro Hero 12", "Cameras", 30000, 39999],
  ["Logitech MX Master 3S", "Accessories", 6500, 8999],
  ["Anker PowerBank 20000mAh", "Accessories", 1800, 2499],
  ["Mechanical Keyboard RGB", "Accessories", 3500, 4999],
  ["Dell 27-inch Monitor", "Electronics", 18000, 23999],
  ["ASUS ROG Gaming Mouse", "Accessories", 2500, 3999],
  ["Realme Buds Air 5", "Audio", 2000, 2999],
];

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[rand(0, arr.length - 1)];
}
function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
function hash(str) {
  return bcryptLite.createHash("sha256").update(str).digest("hex");
}

async function clearDatabase() {
  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    Customer.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Warehouse.deleteMany({}),
    Inventory.deleteMany({}),
    Order.deleteMany({}),
    Payment.deleteMany({}),
    ChatSession.deleteMany({}),
    CustomFunction.deleteMany({}),
    Workflow.deleteMany({}),
    AuditLog.deleteMany({}),
    Counter.deleteMany({}),
  ]);
}

async function seedProjectConfig() {
  const projectId = await generateBusinessId("PRJ");
  const project = await Project.create({
    projectId,
    projectName: "E-Commerce Management",
    description: "Demo project for the Universal AI Chat Interface",
    domain: "ecommerce",
    database: "mongodb",
    collections: [
      {
        name: "orders",
        description: "Customer orders",
        allowedOperations: ["find", "findOne", "aggregate", "create", "update"],
        fields: [
          { name: "orderId", type: "string", description: "Business order ID", searchable: true, filterable: true },
          { name: "city", type: "string", description: "Shipping city", filterable: true },
          { name: "orderStatus", type: "enum", description: "Order status", filterable: true, aggregatable: true },
          { name: "paymentStatus", type: "enum", description: "Payment status", filterable: true, aggregatable: true },
          { name: "pricing.totalAmount", type: "number", description: "Total order amount", aggregatable: true },
          { name: "createdAt", type: "date", description: "Order date", filterable: true },
        ],
      },
      {
        name: "customers",
        description: "Customers",
        allowedOperations: ["find", "findOne", "aggregate", "create"],
        fields: [
          { name: "customerId", type: "string", description: "Business customer ID", searchable: true },
          { name: "firstName", type: "string", description: "First name", searchable: true },
          { name: "lastName", type: "string", description: "Last name", searchable: true },
          { name: "address.city", type: "string", description: "City", filterable: true },
          { name: "region", type: "enum", description: "Sales region", filterable: true, aggregatable: true },
          { name: "totalSpent", type: "number", description: "Lifetime spend", aggregatable: true },
        ],
      },
      {
        name: "products",
        description: "Product catalog",
        allowedOperations: ["find", "findOne", "aggregate"],
        fields: [
          { name: "productId", type: "string", description: "Business product ID", searchable: true },
          { name: "name", type: "string", description: "Product name", searchable: true },
          { name: "pricing.sellingPrice", type: "number", description: "Selling price", filterable: true, aggregatable: true },
          { name: "inventory.stockQuantity", type: "number", description: "Current stock", filterable: true },
          { name: "status", type: "enum", description: "Product status", filterable: true },
        ],
      },
      {
        name: "payments",
        description: "Payments",
        allowedOperations: ["find", "findOne", "aggregate"],
        fields: [
          { name: "status", type: "enum", description: "Payment status", filterable: true, aggregatable: true },
          { name: "method", type: "enum", description: "Payment method", filterable: true },
          { name: "amount", type: "number", description: "Payment amount", aggregatable: true },
        ],
      },
    ],
    settings: { allowCreate: true, allowUpdate: true, allowDelete: false, requireConfirmation: true },
  });

  const functionsDef = [
    { name: "Create Order", category: "mutation", description: "Creates a new order for a customer", parameters: [{ name: "customerName", type: "string", required: true, description: "Customer name" }, { name: "productName", type: "string", required: false, description: "Product name" }, { name: "quantity", type: "number", required: false, description: "Quantity" }] },
    { name: "Update Order Status", category: "mutation", description: "Updates an order's status", parameters: [{ name: "orderId", type: "string", required: true, description: "Order ID" }, { name: "status", type: "string", required: true, description: "New status" }] },
    { name: "Cancel Order", category: "mutation", description: "Cancels an order", parameters: [{ name: "orderId", type: "string", required: true, description: "Order ID" }] },
    { name: "Update Product Stock", category: "mutation", description: "Adjusts product stock levels", parameters: [{ name: "productId", type: "string", required: true, description: "Product ID" }, { name: "quantity", type: "number", required: true, description: "New quantity" }] },
    { name: "Create Customer", category: "mutation", description: "Creates a new customer", parameters: [{ name: "name", type: "string", required: true, description: "Customer name" }] },
  ];
  for (const f of functionsDef) {
    const functionId = await generateBusinessId("FN");
    await CustomFunction.create({ functionId, projectId, ...f, confirmationRequired: true, enabled: true });
  }

  const workflowId = await generateBusinessId("WF");
  await Workflow.create({
    workflowId,
    projectId,
    name: "Low Stock Report",
    description: "Summarizes products below their reorder threshold",
    triggerType: "chat",
    steps: [{ order: 1, functionId: "low-stock-scan", description: "Scan inventory for low stock items" }],
    enabled: true,
  });

  return project;
}

async function seedUsers() {
  const users = [];
  for (let i = 0; i < 3; i++) {
    const userId = await generateBusinessId("USR");
    const first = pick(FIRST_NAMES);
    const last = pick(LAST_NAMES);
    users.push(
      await User.create({
        userId,
        firstName: first,
        lastName: last,
        email: `${first.toLowerCase()}.${last.toLowerCase()}@demo.local`,
        phone: `9${rand(100000000, 999999999)}`,
        passwordHash: hash("demo-password"),
        role: i === 0 ? "admin" : "analyst",
        status: "active",
      })
    );
  }
  return users;
}

async function seedCategories() {
  const names = [...new Set(PRODUCT_TEMPLATES.map((p) => p[1]))];
  const categories = [];
  for (const name of names) {
    const categoryId = await generateBusinessId("CAT");
    categories.push(
      await Category.create({
        categoryId,
        name,
        slug: slugify(name),
        description: `${name} category`,
        status: "active",
      })
    );
  }
  return categories;
}

async function seedWarehouses() {
  const names = ["Mumbai Central WH", "Delhi North WH", "Bangalore South WH", "Kolkata East WH", "Pune West WH"];
  const warehouses = [];
  for (const name of names) {
    const warehouseId = await generateBusinessId("WAR");
    warehouses.push(
      await Warehouse.create({
        warehouseId,
        name,
        code: slugify(name).toUpperCase().slice(0, 6),
        address: `${name}, India`,
        manager: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
        status: "active",
      })
    );
  }
  return warehouses;
}

async function seedProducts(categories) {
  const products = [];
  const catByName = Object.fromEntries(categories.map((c) => [c.name, c]));
  for (let i = 0; i < PRODUCT_TEMPLATES.length; i++) {
    const [name, catName, cost, sell] = PRODUCT_TEMPLATES[i];
    const productId = await generateBusinessId("PRD");
    const stock = rand(0, 120);
    products.push(
      await Product.create({
        productId,
        sku: `SKU-${slugify(name).toUpperCase()}-${i}`,
        barcode: `8901${rand(100000000, 999999999)}`,
        name,
        slug: `${slugify(name)}-${i}`,
        description: `${name} - genuine product, brand new, sealed pack.`,
        brand: name.split(" ")[0],
        categoryId: catByName[catName]?._id,
        pricing: { currency: "INR", costPrice: cost, sellingPrice: sell, discountPercentage: rand(0, 15) },
        tax: { taxType: "GST", taxPercentage: 18 },
        inventory: { stockQuantity: stock, reservedQuantity: rand(0, 5), lowStockThreshold: 15, reorderQuantity: 50 },
        images: [{ url: "", alt: name, isPrimary: true }],
        tags: [catName.toLowerCase()],
        status: stock === 0 ? "out_of_stock" : "active",
      })
    );
  }
  return products;
}

async function seedInventory(products, warehouses) {
  const records = [];
  for (const p of products) {
    const wh = pick(warehouses);
    const inventoryId = await generateBusinessId("INV");
    const qty = p.inventory.stockQuantity;
    records.push(
      await Inventory.create({
        inventoryId,
        productId: p._id,
        sku: p.sku,
        warehouseId: wh._id,
        availableQuantity: qty,
        reservedQuantity: p.inventory.reservedQuantity,
        damagedQuantity: rand(0, 2),
        reorderLevel: p.inventory.lowStockThreshold,
        reorderQuantity: p.inventory.reorderQuantity,
        lastRestockedAt: new Date(Date.now() - rand(1, 60) * 86400000),
        status: qty === 0 ? "out_of_stock" : qty <= p.inventory.lowStockThreshold ? "low_stock" : "in_stock",
      })
    );
  }
  return records;
}

async function seedCustomers() {
  const customers = [];
  for (let i = 0; i < 100; i++) {
    const first = pick(FIRST_NAMES);
    const last = pick(LAST_NAMES);
    const city = pick(CITIES);
    const customerId = await generateBusinessId("CUS");
    customers.push(
      await Customer.create({
        customerId,
        firstName: first,
        lastName: last,
        email: `${first.toLowerCase()}${i}.${last.toLowerCase()}@example.com`,
        phone: `9${rand(100000000, 999999999)}`,
        dateOfBirth: new Date(rand(1970, 2003), rand(0, 11), rand(1, 28)),
        gender: pick(["male", "female"]),
        address: { line1: `${rand(1, 200)} MG Road`, city, state: city, postalCode: `${rand(100000, 999999)}`, country: "India" },
        region: REGION_BY_CITY[city] || pick(REGIONS),
        customerType: Math.random() < 0.85 ? "individual" : "business",
        status: "active",
      })
    );
  }
  return customers;
}

// Amit Singh is guaranteed to exist so the required demo query always works.
async function ensureDemoCustomer(customers) {
  const exists = customers.find((c) => c.firstName === "Amit" && c.lastName === "Singh");
  if (exists) return exists;
  const customerId = await generateBusinessId("CUS");
  const customer = await Customer.create({
    customerId,
    firstName: "Amit",
    lastName: "Singh",
    email: "amit.singh@example.com",
    phone: "9876543210",
    address: { line1: "12 MG Road", city: "Mumbai", state: "Maharashtra", postalCode: "400001", country: "India" },
    region: "West",
    customerType: "individual",
    status: "active",
  });
  customers.push(customer);
  return customer;
}

async function seedOrdersAndPayments(customers, products) {
  const orderStatuses = ["pending", "confirmed", "processing", "packed", "shipped", "delivered", "cancelled", "returned"];
  const paymentMethods = ["UPI", "CARD", "NET_BANKING", "CASH", "WALLET"];
  let orderCount = 0;
  let paymentCount = 0;

  for (let i = 0; i < 200; i++) {
    const customer = pick(customers);
    const orderId = await generateBusinessId("ORD");
    const numItems = rand(1, 3);
    const items = [];
    let subtotal = 0;
    for (let j = 0; j < numItems; j++) {
      const product = pick(products);
      const qty = rand(1, 3);
      const unitPrice = product.pricing.sellingPrice;
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;
      items.push({
        productId: product._id,
        sku: product.sku,
        productName: product.name,
        quantity: qty,
        unitPrice,
        discount: 0,
        tax: Math.round(lineTotal * 0.18),
        total: lineTotal,
      });
    }
    const tax = items.reduce((s, it) => s + it.tax, 0);
    const shippingFee = subtotal > 2000 ? 0 : 99;
    const totalAmount = subtotal + tax + shippingFee;

    // Skew dates over the last 90 days, weighted toward recent, with a chunk today
    let createdAt;
    if (i < 12) {
      createdAt = new Date(Date.now() - rand(0, 6) * 3600000); // today
    } else {
      createdAt = new Date(Date.now() - rand(1, 90) * 86400000);
    }

    const orderStatus = i < 12 ? pick(["pending", "confirmed", "processing"]) : pick(orderStatuses);
    const paymentStatus = orderStatus === "cancelled" ? "refunded" : pick(["paid", "paid", "paid", "pending", "failed"]);

    const order = await Order.create({
      orderId,
      customerId: customer._id,
      customerName: `${customer.firstName} ${customer.lastName}`,
      city: customer.address.city,
      items,
      pricing: { subtotal, discount: 0, tax, shippingFee, totalAmount, currency: "INR" },
      shippingAddress: customer.address,
      billingAddress: customer.address,
      paymentStatus,
      orderStatus,
      cancellation: orderStatus === "cancelled" ? { isCancelled: true, reason: "Customer request", cancelledAt: createdAt } : undefined,
      source: pick(["web", "mobile", "admin", "ai_chat", "api"]),
      createdAt,
      updatedAt: createdAt,
    });
    orderCount++;

    if (paymentStatus !== "pending" || Math.random() < 0.5) {
      const paymentId = await generateBusinessId("PAY");
      await Payment.create({
        paymentId,
        orderId: order._id,
        customerId: customer._id,
        amount: totalAmount,
        currency: "INR",
        method: pick(paymentMethods),
        status: paymentStatus === "paid" ? "successful" : paymentStatus === "refunded" ? "refunded" : pick(["failed", "pending", "processing"]),
        gateway: pick(["razorpay", "stripe", "manual"]),
        transactionReference: `TXN${rand(100000000, 999999999)}`,
        paidAt: paymentStatus === "paid" ? createdAt : null,
        failureReason: paymentStatus === "failed" ? "Insufficient funds" : null,
        createdAt,
        updatedAt: createdAt,
      });
      paymentCount++;
    }

    if (paymentStatus === "paid") {
      await Customer.updateOne({ _id: customer._id }, { $inc: { totalOrders: 1, totalSpent: totalAmount } });
    }
  }

  // Ensure a known order ID exists for the required demo ("Change order ... to shipped")
  const demoCustomer = customers.find((c) => c.firstName === "Amit" && c.lastName === "Singh") || customers[0];
  const knownOrderId = "ORD-" + new Date().getFullYear() + "-000102";
  const alreadyExists = await Order.findOne({ orderId: knownOrderId });
  if (!alreadyExists) {
    const product = products[0];
    await Order.create({
      orderId: knownOrderId,
      customerId: demoCustomer._id,
      customerName: `${demoCustomer.firstName} ${demoCustomer.lastName}`,
      city: demoCustomer.address.city,
      items: [{ productId: product._id, sku: product.sku, productName: product.name, quantity: 1, unitPrice: product.pricing.sellingPrice, discount: 0, tax: Math.round(product.pricing.sellingPrice * 0.18), total: product.pricing.sellingPrice }],
      pricing: { subtotal: product.pricing.sellingPrice, discount: 0, tax: Math.round(product.pricing.sellingPrice * 0.18), shippingFee: 0, totalAmount: Math.round(product.pricing.sellingPrice * 1.18), currency: "INR" },
      shippingAddress: demoCustomer.address,
      billingAddress: demoCustomer.address,
      paymentStatus: "paid",
      orderStatus: "confirmed",
      source: "ai_chat",
    });
  }

  return { orderCount, paymentCount };
}

async function seedChatAndAudit(project) {
  for (let i = 0; i < 10; i++) {
    const sessionId = `demo-session-${i}-${Date.now()}`;
    await ChatSession.create({
      sessionId,
      userId: "demo-user",
      projectId: project.projectId,
      title: pick(["Today's orders", "Revenue by city", "Low stock check", "Top customers", "New order"]),
      messages: [
        { messageId: "m1", role: "user", content: "Show today's orders", createdAt: new Date() },
        { messageId: "m2", role: "assistant", content: "Here are today's orders.", responseType: "table", createdAt: new Date() },
      ],
      status: "active",
    });
  }

  for (let i = 0; i < 55; i++) {
    const auditId = await generateBusinessId("AUD");
    await AuditLog.create({
      auditId,
      userId: "demo-user",
      projectId: project.projectId,
      action: pick(["create_order", "update_order_status", "query_data", "analytics"]),
      intent: pick(["create_record", "update_record", "query_data", "analytics"]),
      entity: "orders",
      status: pick(["success", "success", "success", "failed"]),
      source: "ai",
      confirmationStatus: pick(["confirmed", "not_required"]),
      executionTimeMs: rand(20, 400),
    });
  }
}

export async function seedDatabase({ silent = false } = {}) {
  const log = (...args) => !silent && console.log(...args);

  log("[seed] Clearing existing data...");
  await clearDatabase();

  log("[seed] Creating project configuration...");
  const project = await seedProjectConfig();

  log("[seed] Creating users...");
  await seedUsers();

  log("[seed] Creating categories...");
  const categories = await seedCategories();

  log("[seed] Creating warehouses...");
  const warehouses = await seedWarehouses();

  log("[seed] Creating products...");
  const products = await seedProducts(categories);

  log("[seed] Creating inventory records...");
  await seedInventory(products, warehouses);

  log("[seed] Creating customers...");
  let customers = await seedCustomers();
  await ensureDemoCustomer(customers);

  log("[seed] Creating orders and payments...");
  const { orderCount, paymentCount } = await seedOrdersAndPayments(customers, products);

  log("[seed] Creating chat sessions and audit logs...");
  await seedChatAndAudit(project);

  log(`[seed] Done. Project: ${project.projectId}, Orders: ${orderCount}, Payments: ${paymentCount}`);
  return project;
}

// Allow running directly: npm run seed
if (import.meta.url === `file://${process.argv[1]}`) {
  connectDB()
    .then(async (connected) => {
      if (!connected) {
        console.error("[seed] Could not connect to MongoDB. Check MONGODB_URI in .env");
        process.exit(1);
      }
      await seedDatabase();
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error("[seed] Failed:", err);
      process.exit(1);
    });
}
