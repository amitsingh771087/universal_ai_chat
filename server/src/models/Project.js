import mongoose from "mongoose";

const fieldMetaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, required: true }, // string | number | date | boolean | enum | objectId
    description: { type: String, default: "" },
    searchable: { type: Boolean, default: false },
    filterable: { type: Boolean, default: false },
    aggregatable: { type: Boolean, default: false },
  },
  { _id: false }
);

const collectionMetaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // e.g. "orders" - must match a Mongoose model name (lowercased)
    description: { type: String, default: "" },
    allowedOperations: {
      type: [String],
      enum: ["find", "findOne", "aggregate", "create", "update", "delete"],
      default: ["find", "findOne"],
    },
    fields: { type: [fieldMetaSchema], default: [] },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    projectId: { type: String, required: true, unique: true, index: true },
    projectName: { type: String, required: true },
    description: { type: String, default: "" },
    domain: { type: String, required: true, index: true }, // e.g. "ecommerce", "hr", "finance"
    database: { type: String, default: "mongodb" },
    collections: { type: [collectionMetaSchema], default: [] },
    settings: {
      allowCreate: { type: Boolean, default: true },
      allowUpdate: { type: Boolean, default: true },
      allowDelete: { type: Boolean, default: false },
      requireConfirmation: { type: Boolean, default: true },
    },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.model("Project", projectSchema);
