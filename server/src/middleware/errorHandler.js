import { dbIsConnected } from "../config/db.js";

export function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: "Route not found" });
}

export function errorHandler(err, req, res, next) {
  console.error("[error]", err.message);

  if (!dbIsConnected() && /buffering timed out|ECONNREFUSED|ENOTFOUND/.test(err.message || "")) {
    return res.status(503).json({
      success: false,
      message: "Project database is currently unavailable. Check MONGODB_URI in your .env file.",
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.expose ? err.message : "Something went wrong processing your request.",
  });
}

export function requireDb(req, res, next) {
  if (!dbIsConnected()) {
    return res.status(503).json({
      success: false,
      message: "Project database is currently unavailable. Check MONGODB_URI in your .env file.",
    });
  }
  next();
}
