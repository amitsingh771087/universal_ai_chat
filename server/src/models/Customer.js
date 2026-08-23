import mongoose from "mongoose";
import { withAuditFields } from "../utils/schemaPlugins.js";

const addressSchema = new mongoose.Schema(
  {
    line1: String,
    line2: String,
    city: { type: String },
    state: String,
    postalCode: String,
    country: { type: String, default: "India" },
  },
  { _id: false }
);

const customerSchema = new mongoose.Schema(
  {
    customerId: { type: String, required: true, unique: true, index: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, trim: true },
    email: { type: String, unique: true, sparse: true, lowercase: true, index: true },
    phone: { type: String, index: true },
    dateOfBirth: Date,
    gender: { type: String, enum: ["male", "female", "other", "unspecified"], default: "unspecified" },
    address: addressSchema,
    region: { type: String, enum: ["North", "South", "East", "West", "Central"], index: true },
    customerType: { type: String, enum: ["individual", "business"], default: "individual" },
    totalOrders: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "inactive", "blocked"], default: "active", index: true },
  },
  { timestamps: true }
);

withAuditFields(customerSchema);

customerSchema.index({ firstName: "text", lastName: "text", email: "text" });
customerSchema.index({ "address.city": 1 });

export default mongoose.model("Customer", customerSchema);
