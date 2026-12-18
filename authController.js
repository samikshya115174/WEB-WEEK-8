// Import the user model and JWT library for account creation and login.
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");

// Create a signed JWT for an authenticated user.
function createToken(userId) {
  // Use a secret that exists only in the backend environment.
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d"
  });
}

// Register a user, hash their password through the model hook, and return a token.
const signup = asyncHandler(async (req, res) => {
  // Normalize and validate the values received from the request body.
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (name.length < 2 || name.length > 60) {
    return res.status(400).json({ message: "Name must contain 2 to 60 characters." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: "Password must contain 8 to 128 characters." });
  }

  // Check for an existing account before attempting to create the user.
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({ message: "An account with this email already exists." });
  }

  // Save the user; the User model hashes the password before persistence.
  const user = await User.create({ name, email, password });
  const token = createToken(user._id);

  // Return safe account fields and the token, never the password hash.
  return res.status(201).json({
    message: "Account created successfully.",
    token,
    user: { id: user._id, name: user.name, email: user.email }
  });
});

// Authenticate an existing user and issue a fresh JWT.
const login = asyncHandler(async (req, res) => {
  // Normalize email and request the password field for comparison.
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  // Explicitly select password because the schema hides it by default.
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }

  // Generate a new token after successful password verification.
  const token = createToken(user._id);

  // Return the token and safe profile information.
  return res.status(200).json({
    message: "Login successful.",
    token,
    user: { id: user._id, name: user.name, email: user.email }
  });
});

// Return the profile associated with the current valid token.
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    user: { id: req.user._id, name: req.user.name, email: req.user.email }
  });
});

// JWTs in this starter are stateless; logout is completed client-side by discarding the token.
const logout = asyncHandler(async (req, res) => {
  res.status(200).json({ message: "Logout acknowledged. Discard the token on the client." });
});

// Export authentication handlers.
module.exports = { signup, login, getMe, logout };
