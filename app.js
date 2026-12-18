// Load Express and middleware used to secure and configure the API.
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

// Create the Express application instance.
const app = express();

// Set common security headers and allow requests from the configured frontend.
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Parse JSON bodies and limit payload size.
app.use(express.json({ limit: "20kb" }));

// Apply a basic rate limit to reduce repeated automated requests.
app.use("/api", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false
}));

// Provide a simple endpoint for checking whether the API is available.
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "To-Do API is running." });
});

// Mount authentication and task REST endpoints.
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// Route unknown requests and send errors through one JSON handler.
app.use(notFound);
app.use(errorHandler);

// Export the configured app for the server entry point.
module.exports = app;
