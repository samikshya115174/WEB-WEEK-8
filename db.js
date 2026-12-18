// Import Mongoose so the API can connect to MongoDB.
const mongoose = require("mongoose");

// Open the database connection using the URI stored in the environment.
async function connectDB() {
  // Stop startup early when the database URI has not been configured.
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from the environment.");
  }

  // Connect to MongoDB and print a short confirmation for the developer.
  const connection = await mongoose.connect(process.env.MONGODB_URI);
  console.log(`MongoDB connected: ${connection.connection.host}`);
}

// Export the connection helper for the server entry point.
module.exports = connectDB;
