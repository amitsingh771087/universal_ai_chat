/**
 * Adds the standard production audit fields used across most collections:
 * createdBy, updatedBy, isDeleted, version. `timestamps: true` on the
 * schema itself already gives us createdAt / updatedAt.
 */
export function withAuditFields(schema) {
  schema.add({
    createdBy: { type: String, default: null },
    updatedBy: { type: String, default: null },
    isDeleted: { type: Boolean, default: false, index: true },
    version: { type: Number, default: 1 },
  });

  schema.pre("save", function (next) {
    if (!this.isNew) this.version += 1;
    next();
  });

  // Default queries exclude soft-deleted docs unless explicitly overridden.
  schema.query.notDeleted = function () {
    return this.where({ isDeleted: false });
  };
}
