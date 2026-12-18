// Import Mongoose for the user schema and bcrypt for password hashing.
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Define the fields stored for each registered user.
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
      minlength: 2,
      maxlength: 60
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address."]
    },
    password: {
      type: String,
      required: [true, "Password is required."],
      minlength: 8,
      select: false
    }
  },
  { timestamps: true }
);

// Hash the password before saving a new or changed password.
userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();

  try {
    this.password = await bcrypt.hash(this.password, 12);
    return next();
  } catch (error) {
    return next(error);
  }
});

// Compare a login password with the saved password hash.
userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Export the User model.
module.exports = mongoose.model("User", userSchema);
