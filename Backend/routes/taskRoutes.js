/**
 * Task Routes
 * Handles task management endpoints
 */

const express = require("express");
const router = express.Router();
const {
  getTasks,
  getTasksByAgent,
  updateTaskStatus,
  getTaskStats,
} = require("../controller/taskController");
const { protect } = require("../middleware/auth");

// All routes require authentication
router.use(protect);

// Task routes
router.get("/", getTasks);
router.get("/stats", getTaskStats);
router.get("/agent/:agentId", getTasksByAgent);
router.put("/:id", updateTaskStatus);

module.exports = router;
