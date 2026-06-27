const express = require("express");
const router = express.Router();
const Proposal = require("../models/Proposal");
const Task = require("../models/Task");
const verifyToken = require("../middleware/verifyToken");
const verifyRole = require("../middleware/verifyRole");

// POST /api/proposals — submit proposal (freelancer)
router.post("/", verifyToken, verifyRole("freelancer"), async (req, res) => {
  try {
    const { task_id, proposed_budget, estimated_days, cover_note } = req.body;

    if (!task_id || !proposed_budget || !estimated_days || !cover_note) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check task exists and is open
    const task = await Task.findById(task_id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.status !== "open") {
      return res.status(400).json({ message: "Task is not open for proposals" });
    }

    // One proposal per freelancer per task
    const existing = await Proposal.findOne({
      task_id,
      freelancer_email: req.user.email,
    });
    if (existing) {
      return res.status(400).json({ message: "You already submitted a proposal for this task" });
    }

    const proposal = await Proposal.create({
      task_id,
      freelancer_email: req.user.email,
      proposed_budget: parseFloat(proposed_budget),
      estimated_days: parseInt(estimated_days),
      cover_note,
    });

    res.status(201).json(proposal);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/proposals/my — freelancer's own proposals
router.get("/my", verifyToken, verifyRole("freelancer"), async (req, res) => {
  try {
    const proposals = await Proposal.find({
      freelancer_email: req.user.email,
    })
      .populate("task_id", "title category budget status")
      .sort({ submitted_at: -1 });

    res.json(proposals);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/proposals/task/:taskId — client sees proposals for their task
router.get("/task/:taskId", verifyToken, verifyRole("client"), async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.client_email !== req.user.email) {
      return res.status(403).json({ message: "Not your task" });
    }

    const proposals = await Proposal.find({ task_id: req.params.taskId }).sort({
      submitted_at: -1,
    });
    res.json(proposals);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/proposals/client/all — all proposals for all client tasks
router.get("/client/all", verifyToken, verifyRole("client"), async (req, res) => {
  try {
    // Get all tasks by this client
    const tasks = await Task.find({ client_email: req.user.email });
    const taskIds = tasks.map((t) => t._id);

    const proposals = await Proposal.find({ task_id: { $in: taskIds } })
      .populate("task_id", "title budget status")
      .sort({ submitted_at: -1 });

    res.json(proposals);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/proposals/:id/accept — accept proposal (client)
router.put("/:id/accept", verifyToken, verifyRole("client"), async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id).populate("task_id");
    if (!proposal) return res.status(404).json({ message: "Proposal not found" });

    const task = proposal.task_id;
    if (task.client_email !== req.user.email) {
      return res.status(403).json({ message: "Not your task" });
    }

    // Only one acceptance per task
    const alreadyAccepted = await Proposal.findOne({
      task_id: task._id,
      status: "accepted",
    });
    if (alreadyAccepted) {
      return res.status(400).json({ message: "A proposal is already accepted for this task" });
    }

    proposal.status = "accepted";
    await proposal.save();

    res.json({ proposal, taskId: task._id });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/proposals/:id/reject — reject proposal (client)
router.put("/:id/reject", verifyToken, verifyRole("client"), async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id).populate("task_id");
    if (!proposal) return res.status(404).json({ message: "Proposal not found" });

    if (proposal.task_id.client_email !== req.user.email) {
      return res.status(403).json({ message: "Not your task" });
    }

    proposal.status = "rejected";
    await proposal.save();
    res.json(proposal);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/proposals/active — freelancer active (accepted) projects
router.get("/active", verifyToken, verifyRole("freelancer"), async (req, res) => {
  try {
    const proposals = await Proposal.find({
      freelancer_email: req.user.email,
      status: "accepted",
    }).populate("task_id", "title category budget deadline status deliverable_url client_email");

    res.json(proposals);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
