/**
 * Agent Routes
 * Handles agent CRUD endpoints
 */

const express = require("express");
const router = express.Router();
const {
  getAgents,
  getAgent,
  createAgent,
  updateAgent,
  deleteAgent,
} = require("../controller/agentController");
const { protect } = require("../middleware/auth");

// All routes require authentication
router.use(protect);

// CRUD routes
router.route("/").get(getAgents).post(createAgent);

router.route("/:id").get(getAgent).put(updateAgent).delete(deleteAgent);

module.exports = router;
