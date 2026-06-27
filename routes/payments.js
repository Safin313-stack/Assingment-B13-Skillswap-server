const express = require("express");
const router = express.Router();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Payment = require("../models/Payment");
const Task = require("../models/Task");
const Proposal = require("../models/Proposal");
const verifyToken = require("../middleware/verifyToken");
const verifyRole = require("../middleware/verifyRole");

// POST /api/payments/create-checkout — create Stripe session
router.post("/create-checkout", verifyToken, verifyRole("client"), async (req, res) => {
  try {
    const { proposalId } = req.body;

    const proposal = await Proposal.findById(proposalId).populate("task_id");
    if (!proposal) return res.status(404).json({ message: "Proposal not found" });

    const task = proposal.task_id;
    if (task.client_email !== req.user.email) {
      return res.status(403).json({ message: "Not your task" });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: task.title,
              description: `Payment to freelancer: ${proposal.freelancer_email}`,
            },
            unit_amount: Math.round(proposal.proposed_budget * 100),
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.CLIENT_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}&proposal_id=${proposalId}`,
      cancel_url: `${process.env.CLIENT_URL}/dashboard/client`,
      metadata: {
        proposal_id: proposalId.toString(),
        task_id: task._id.toString(),
        client_email: req.user.email,
        freelancer_email: proposal.freelancer_email,
        amount: proposal.proposed_budget.toString(),
      },
    });

    res.json({ url: session.url });
  } catch (err) {
    res.status(500).json({ message: "Stripe error", error: err.message });
  }
});

// GET /api/payments/confirm-session — verify payment after redirect
router.get("/confirm-session", verifyToken, async (req, res) => {
  try {
    const { session_id, proposal_id } = req.query;

    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status !== "paid") {
      return res.status(400).json({ message: "Payment not completed" });
    }

    // Save payment record
    const existing = await Payment.findOne({ transaction_id: session.id });
    if (!existing) {
      await Payment.create({
        client_email: session.metadata.client_email,
        freelancer_email: session.metadata.freelancer_email,
        task_id: session.metadata.task_id,
        amount: parseFloat(session.metadata.amount),
        transaction_id: session.id,
        payment_status: "paid",
      });

      // Update task to in-progress
      await Task.findByIdAndUpdate(session.metadata.task_id, {
        status: "in-progress",
      });
    }

    res.json({
      success: true,
      task_id: session.metadata.task_id,
      freelancer_email: session.metadata.freelancer_email,
      amount: session.metadata.amount,
      task_title: session.metadata.task_title || "Task",
    });
  } catch (err) {
    res.status(500).json({ message: "Confirm error", error: err.message });
  }
});

// GET /api/payments/all — admin sees all payments
router.get("/all", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const payments = await Payment.find().sort({ paid_at: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/payments/earnings — freelancer earnings
router.get("/earnings", verifyToken, verifyRole("freelancer"), async (req, res) => {
  try {
    const payments = await Payment.find({ freelancer_email: req.user.email })
      .populate("task_id", "title")
      .sort({ paid_at: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
