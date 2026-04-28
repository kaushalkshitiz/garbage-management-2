const express = require("express");
const nodemailer = require("nodemailer");

const Complaint = require("../models/Complaint");
const User = require("../models/User");
const { authMiddleware, requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

const statusMailer = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendStatusEmail(to, subject, text) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !to) return;
  try {
    await statusMailer.sendMail({ from: process.env.EMAIL_USER, to, subject, text });
  } catch (error) {
    console.warn("Failed to send email:", error.message);
  }
}

// Basic in-memory rate limiter for report submissions.
const reportHits = new Map();
function reportRateLimiter(req, res, next) {
  const key = req.ip;
  const now = Date.now();
  const windowMs = 60 * 1000;
  const limit = 10;
  const hit = reportHits.get(key) || { count: 0, start: now };
  if (now - hit.start > windowMs) {
    reportHits.set(key, { count: 1, start: now });
    return next();
  }
  if (hit.count >= limit) {
    return res.status(429).json({ message: "Too many requests. Try again soon." });
  }
  hit.count += 1;
  reportHits.set(key, hit);
  next();
}

router.get("/", authMiddleware, requireAdmin, async (_req, res) => {
  const complaints = await Complaint.find().sort({ createdAt: -1 });
  return res.json(complaints);
});

router.get("/track/:trackingId", async (req, res) => {
  const complaint = await Complaint.findOne({ trackingId: req.params.trackingId });
  if (!complaint) return res.status(404).json({ message: "Tracking ID not found" });
  return res.json(complaint);
});

router.get("/:id", authMiddleware, async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ message: "Complaint not found" });
  return res.json(complaint);
});

router.post("/", authMiddleware, reportRateLimiter, async (req, res) => {
  try {
    const { title, description, priority, location, imageUrl } = req.body;
    if (!title || !description || !location) {
      return res.status(400).json({ message: "Title, description and location are required" });
    }

    const complaint = await Complaint.create({
      title,
      description,
      priority: priority || "Medium",
      location,
      imageUrl: imageUrl || "",
      userId: req.user.id,
    });

    const user = await User.findById(req.user.id);
    await sendStatusEmail(
      user?.email,
      `Complaint received: ${complaint.trackingId}`,
      `Your complaint ${complaint.trackingId} has been received and is currently ${complaint.status}.`
    );

    return res.status(201).json(complaint);
  } catch (error) {
    return res.status(500).json({ message: "Failed to submit complaint", error: error.message });
  }
});

router.put("/:id", authMiddleware, requireAdmin, async (req, res) => {
  const { status, priority } = req.body;
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ message: "Complaint not found" });

  if (status) complaint.status = status;
  if (priority) complaint.priority = priority;
  if (status === "Resolved") complaint.resolvedAt = new Date();
  await complaint.save();

  const user = await User.findById(complaint.userId);
  await sendStatusEmail(
    user?.email,
    `Complaint update: ${complaint.trackingId}`,
    `Your complaint ${complaint.trackingId} is now marked as ${complaint.status}.`
  );

  return res.json(complaint);
});

module.exports = router;
