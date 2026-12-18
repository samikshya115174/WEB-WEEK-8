// Import the Task model and async wrapper for database-backed route handlers.
const Task = require("../models/Task");
const asyncHandler = require("../utils/asyncHandler");

// Return only tasks owned by the authenticated user.
const getTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ count: tasks.length, tasks });
});

// Create a task for the authenticated user.
const createTask = asyncHandler(async (req, res) => {
  // Validate the required title before sending data to MongoDB.
  const title = String(req.body.title || "").trim();
  const description = String(req.body.description || "").trim();
  const { dueDate } = req.body;

  if (!title || title.length > 120) {
    return res.status(400).json({ message: "Title is required and must be at most 120 characters." });
  }
  if (description.length > 1000) {
    return res.status(400).json({ message: "Description must be at most 1000 characters." });
  }
  if (dueDate && Number.isNaN(Date.parse(dueDate))) {
    return res.status(400).json({ message: "Due date must be a valid date." });
  }

  // Attach the owner on the server; never trust a client-supplied user ID.
  const task = await Task.create({
    title,
    description,
    dueDate: dueDate || null,
    user: req.user._id
  });

  res.status(201).json({ message: "Task created successfully.", task });
});

// Return a single task only when it belongs to the current user.
const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) return res.status(404).json({ message: "Task not found." });
  res.status(200).json({ task });
});

// Replace editable task fields using PUT.
const replaceTask = asyncHandler(async (req, res) => {
  const title = String(req.body.title || "").trim();
  const description = String(req.body.description || "").trim();
  const { dueDate, isCompleted } = req.body;

  if (!title || title.length > 120) {
    return res.status(400).json({ message: "Title is required and must be at most 120 characters." });
  }
  if (description.length > 1000) {
    return res.status(400).json({ message: "Description must be at most 1000 characters." });
  }
  if (typeof isCompleted !== "boolean") {
    return res.status(400).json({ message: "isCompleted must be true or false." });
  }
  if (dueDate && Number.isNaN(Date.parse(dueDate))) {
    return res.status(400).json({ message: "Due date must be a valid date." });
  }

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { title, description, dueDate: dueDate || null, isCompleted },
    { new: true, runValidators: true }
  );

  if (!task) return res.status(404).json({ message: "Task not found." });
  res.status(200).json({ message: "Task replaced successfully.", task });
});

// Partially update task fields using PATCH.
const updateTask = asyncHandler(async (req, res) => {
  // Build an allow-listed update object to prevent changing ownership or other fields.
  const updates = {};
  if (Object.prototype.hasOwnProperty.call(req.body, "title")) {
    const title = String(req.body.title).trim();
    if (!title || title.length > 120) {
      return res.status(400).json({ message: "Title must contain 1 to 120 characters." });
    }
    updates.title = title;
  }
  if (Object.prototype.hasOwnProperty.call(req.body, "description")) {
    const description = String(req.body.description).trim();
    if (description.length > 1000) {
      return res.status(400).json({ message: "Description must be at most 1000 characters." });
    }
    updates.description = description;
  }
  if (Object.prototype.hasOwnProperty.call(req.body, "dueDate")) {
    if (req.body.dueDate && Number.isNaN(Date.parse(req.body.dueDate))) {
      return res.status(400).json({ message: "Due date must be a valid date." });
    }
    updates.dueDate = req.body.dueDate || null;
  }
  if (Object.prototype.hasOwnProperty.call(req.body, "isCompleted")) {
    if (typeof req.body.isCompleted !== "boolean") {
      return res.status(400).json({ message: "isCompleted must be true or false." });
    }
    updates.isCompleted = req.body.isCompleted;
  }

  // Reject empty or unsupported PATCH payloads.
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: "Provide at least one valid field to update." });
  }

  // Match both task ID and owner ID to enforce per-user access control.
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!task) return res.status(404).json({ message: "Task not found." });
  res.status(200).json({ message: "Task updated successfully.", task });
});

// Delete a task and respond only after MongoDB confirms the deletion.
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!task) return res.status(404).json({ message: "Task not found." });
  res.status(200).json({ message: "Task deleted successfully.", deletedTaskId: task._id });
});

// Export task handlers.
module.exports = { getTasks, createTask, getTask, replaceTask, updateTask, deleteTask };
