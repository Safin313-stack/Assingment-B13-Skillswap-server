const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Review = require("../models/Review");
const verifyToken = require("../middleware/verifyToken");
const verifyRole = require("../middleware/verifyRole");

// GET /api/users/freelancers — browse freelancers (public)
router.get("/freelancers", async (req, res) => {
  try {
    const freelancers = await User.find({ role: "freelancer", isBlocked: false })
      .select("-password")
      .sort({ createdAt: -1 });

    // Add avg rating for each
    const result = await Promise.all(
      freelancers.map(async (f) => {
        const reviews = await Review.find({ reviewee_email: f.email });
        const avg =
          reviews.length > 0
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : 0;
        return {
          ...f.toObject(),
          avgRating: parseFloat(avg.toFixed(1)),
          totalReviews: reviews.length,
        };
      })
    );

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/users/freelancers/top — top 6 for home page
router.get("/freelancers/top", async (req, res) => {
  try {
    const freelancers = await User.find({ role: "freelancer", isBlocked: false })
      .select("-password")
      .limit(10);

    const result = await Promise.all(
      freelancers.map(async (f) => {
        const reviews = await Review.find({ reviewee_email: f.email });
        const avg =
          reviews.length > 0
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : 0;
        return {
          ...f.toObject(),
          avgRating: parseFloat(avg.toFixed(1)),
          totalJobs: reviews.length,
        };
      })
    );

    // Sort by rating
    result.sort((a, b) => b.avgRating - a.avgRating);
    res.json(result.slice(0, 6));
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/users/freelancer/:email — public profile
router.get("/freelancer/:email", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email, role: "freelancer" }).select("-password");
    if (!user) return res.status(404).json({ message: "Freelancer not found" });

    const reviews = await Review.find({ reviewee_email: req.params.email });
    const avg =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    res.json({
      ...user.toObject(),
      avgRating: parseFloat(avg.toFixed(1)),
      reviews,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/users/profile — update own profile (freelancer)
router.put("/profile", verifyToken, verifyRole("freelancer"), async (req, res) => {
  try {
    const { name, image, skills, bio, hourlyRate } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, image, skills, bio, hourlyRate },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/users/admin/all — admin sees all users
router.get("/admin/all", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/users/admin/:id/block — block user
router.put("/admin/:id/block", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: true },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/users/admin/:id/unblock — unblock user
router.put("/admin/:id/unblock", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: false },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/users/stats — admin stats
router.get("/admin/stats", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalFreelancers = await User.countDocuments({ role: "freelancer" });
    const totalClients = await User.countDocuments({ role: "client" });
    res.json({ totalUsers, totalFreelancers, totalClients });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
