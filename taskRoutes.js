// Import Express, task handlers, and the JWT protection middleware.
const express = require("express");
const {
  getTasks, createTask, getTask, replaceTask, updateTask, deleteTask
} = require("../controllers/taskController");
const { protect } = require("../middleware/authMiddleware");

// Create a router for task resources.
const router = express.Router();

// Require authentication for every task endpoint in this router.
router.use(protect);

// Define standard REST collection and item routes.
router.route("/").get(getTasks).post(createTask);
router.route("/:id").get(getTask).put(replaceTask).patch(updateTask).delete(deleteTask);

// Export the task router.
module.exports = router;
