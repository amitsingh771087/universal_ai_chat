import mongoose from "mongoose";

let isConnected = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn(
      "[db] MONGODB_URI not set. The server will start, but any request that " +
        "touches the database will fail until you configure it in .env."
    );
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    isConnected = true;
    console.log("[db] Connected to MongoDB");
    return true;
  } catch (err) {
    console.error("[db] Failed to connect to MongoDB:", err.message);
    return false;
  }
}

export function dbIsConnected() {
  return isConnected && mongoose.connection.readyState === 1;
}
