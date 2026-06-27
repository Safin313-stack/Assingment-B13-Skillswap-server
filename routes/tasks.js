const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const Proposal = require("../models/Proposal");
const verifyToken = require("../middleware/verifyToken");
const verifyRole = require("../middleware/verifyRole");

// GET /api/tasks — browse with search, filter, pagination
router.get("/", async (req, res) => {
  try {
    const { search, category, page = 1, limit = 9 } = req.query;
    const query = { status: "open" };

    if (search) {
      query.title = { $regex: search, $options: "i" };
    }
    if (category && category !== "All") {
      query.category = category;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Task.countDocuments(query);
    const tasks = await Task.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      tasks,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/tasks/latest — for home page (6 latest open)
router.get("/latest", async (req, res) => {
  try {
    const tasks = await Task.find({ status: "open" })
      .sort({ createdAt: -1 })
      .limit(6);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/tasks/client — my tasks (client)
router.get("/client", verifyToken, verifyRole("client"), async (req, res) => {
  try {
    const tasks = await Task.find({ client_email: req.user.email }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/tasks/:id — single task
router.get("/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/tasks — create task (client only)
router.post("/", verifyToken, verifyRole("client"), async (req, res) => {
  try {
    const { title, category, description, budget, deadline } = req.body;

    if (!title || !category || !description || !budget || !deadline) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const task = await Task.create({
      title,
      category,
      description,
      budget: parseFloat(budget),
      deadline: new Date(deadline),
      client_email: req.user.email,
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/tasks/:id — edit task (client, only if open)
router.put("/:id", verifyToken, verifyRole("client"), async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.client_email !== req.user.email) {
      return res.status(403).json({ message: "Not your task" });
    }
    if (task.status !== "open") {
      return res.status(400).json({ message: "Cannot edit a task that is not open" });
    }

    const { title, category, description, budget, deadline } = req.body;
    task.title = title || task.title;
    task.category = category || task.category;
    task.description = description || task.description;
    task.budget = budget ? parseFloat(budget) : task.budget;
    task.deadline = deadline ? new Date(deadline) : task.deadline;

    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/tasks/:id — delete task (client, only if no accepted proposal)
router.delete("/:id", verifyToken, verifyRole("client"), async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.client_email !== req.user.email) {
      return res.status(403).json({ message: "Not your task" });
    }

    // Check if any proposal is accepted
    const accepted = await Proposal.findOne({ task_id: task._id, status: "accepted" });
    if (accepted) {
      return res.status(400).json({ message: "Cannot delete task with an accepted proposal" });
    }

    await task.deleteOne();
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/tasks/:id/complete — mark completed (freelancer submits deliverable)
router.put("/:id/complete", verifyToken, verifyRole("freelancer"), async (req, res) => {
  try {
    const { deliverable_url } = req.body;
    if (!deliverable_url) {
      return res.status(400).json({ message: "Deliverable URL is required" });
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status: "completed", deliverable_url },
      { new: true }
    );
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/tasks/admin/all — admin sees all tasks
router.get("/admin/all", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/tasks/admin/:id — admin delete any task
router.delete("/admin/:id", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Task deleted by admin" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
