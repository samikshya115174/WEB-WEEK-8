// Import JWT to verify signed access tokens.
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protect routes by requiring a valid Bearer token.
async function protect(req, res, next) {
  // Read the Authorization header and extract the Bearer token.
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");

  // Reject requests with no correctly formatted token.
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Authentication required. Provide a Bearer token." });
  }

  try {
    // Verify the token signature and expiry using the server-only secret.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Load the account referenced by the token, excluding its password hash.
    const user = await User.findById(decoded.userId).select("_id name email");

    // Reject tokens belonging to a deleted account.
    if (!user) {
      return res.status(401).json({ message: "The account for this token no longer exists." });
    }

    // Make the authenticated user available to the next handler.
    req.user = user;
    return next();
  } catch (error) {
    // Return a clear authentication response for expired or invalid tokens.
    return res.status(401).json({ message: "Invalid or expired authentication token." });
  }
}

// Export the middleware.
module.exports = { protect };
