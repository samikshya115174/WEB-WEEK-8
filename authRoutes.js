// Import Express and authentication controller functions.
const express = require("express");
const { signup, login, getMe, logout } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// Create a router for account and session endpoints.
const router = express.Router();

// Public endpoints allow account creation and login.
router.post("/signup", signup);
router.post("/login", login);

// Protected endpoints require a valid JWT.
router.get("/me", protect, getMe);
router.post("/logout", protect, logout);

// Export the authentication router.
module.exports = router;
