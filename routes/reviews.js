const express = require("express");
const router = express.Router();
const Review = require("../models/Review");
const verifyToken = require("../middleware/verifyToken");
const verifyRole = require("../middleware/verifyRole");

// POST /api/reviews — submit review (client after task completed)
router.post("/", verifyToken, verifyRole("client"), async (req, res) => {
  try {
    const { task_id, reviewee_email, rating, comment } = req.body;

    if (!task_id || !reviewee_email || !rating || !comment) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const existing = await Review.findOne({ task_id, reviewer_email: req.user.email });
    if (existing) {
      return res.status(400).json({ message: "You already reviewed this task" });
    }

    const review = await Review.create({
      task_id,
      reviewer_email: req.user.email,
      reviewee_email,
      rating: parseInt(rating),
      comment,
    });

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/reviews/:email — get reviews for a freelancer
router.get("/:email", async (req, res) => {
  try {
    const reviews = await Review.find({ reviewee_email: req.params.email })
      .sort({ created_at: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
