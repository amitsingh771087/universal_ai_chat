import express from "express";
import cors from "cors";
import { securityHeaders } from "./middleware/security.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

import chatRoutes from "./routes/chat.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import productRoutes from "./routes/product.routes.js";
import orderRoutes from "./routes/order.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import inventoryRoutes from "./routes/inventory.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import projectRoutes from "./routes/project.routes.js";
import demoRoutes from "./routes/demo.routes.js";
import { dbIsConnected } from "./config/db.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.use(securityHeaders);

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "ok",
    database: dbIsConnected() ? "connected" : "disconnected",
    aiProvider: process.env.AI_PROVIDER || "rules",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/chat", chatRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/demo", demoRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
