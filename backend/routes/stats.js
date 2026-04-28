const express = require("express");
const Complaint = require("../models/Complaint");
const { authMiddleware, requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, requireAdmin, async (_req, res) => {
  const [total, pending, resolved, resolvedComplaints] = await Promise.all([
    Complaint.countDocuments(),
    Complaint.countDocuments({ status: "Pending" }),
    Complaint.countDocuments({ status: "Resolved" }),
    Complaint.find({ status: "Resolved", resolvedAt: { $ne: null } }),
  ]);

  const resolvedToday = await Complaint.countDocuments({
    status: "Resolved",
    resolvedAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
  });

  const avgResolutionMs =
    resolvedComplaints.length === 0
      ? 0
      : resolvedComplaints.reduce((acc, c) => acc + (c.resolvedAt - c.createdAt), 0) /
        resolvedComplaints.length;

  return res.json({
    total,
    pending,
    resolved,
    resolvedToday,
    averageResolutionHours: Number((avgResolutionMs / (1000 * 60 * 60)).toFixed(2)),
  });
});

module.exports = router;
