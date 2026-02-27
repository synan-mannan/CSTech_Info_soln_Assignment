/**
 * Auth Routes
 * Handles authentication endpoints
 */

const express = require("express");
const router = express.Router();
const { login, getMe, signup } = require("../controller/authController");
const { protect } = require("../middleware/auth");

// Public routes
router.post("/login", login);
router.post("/signup", signup);

// Protected routes
router.get("/me", protect, getMe);

module.exports = router;
