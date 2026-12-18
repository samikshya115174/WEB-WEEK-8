// Load environment variables before importing application configuration.
require("dotenv").config();

// Import the database connection and configured Express application.
const connectDB = require("./config/db");
const app = require("./app");

// Read the configured port or use the coursework default.
const PORT = Number(process.env.PORT) || 5000;

// Start the API only after validating required secrets and connecting to MongoDB.
async function startServer() {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error("JWT_SECRET must be configured with at least 32 characters.");
    }

    await connectDB();

    // Begin accepting HTTP requests after the database is ready.
    app.listen(PORT, () => {
      console.log(`To-Do API listening at http://localhost:${PORT}`);
    });
  } catch (error) {
    // Fail startup clearly instead of running without a database or JWT secret.
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

// Run the startup function.
startServer();
