const mongoose = require("mongoose");

function buildTrackingId(seq) {
  const year = new Date().getFullYear();
  return `GS-${year}-${String(seq).padStart(4, "0")}`;
}

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Resolved"],
      default: "Pending",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    location: { type: String, required: true, trim: true },
    imageUrl: { type: String, default: "" },
    trackingId: { type: String, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

complaintSchema.pre("validate", async function autoTrackingId(next) {
  if (this.trackingId) return next();
  const count = await this.constructor.countDocuments();
  this.trackingId = buildTrackingId(count + 1);
  next();
});

module.exports = mongoose.model("Complaint", complaintSchema);
