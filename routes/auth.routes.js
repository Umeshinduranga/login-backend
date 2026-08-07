const express = require("express");
const {
  register,
  login,
  getProfile
} = require("../controller/auth.controller");
const {
  authenticateToken,
  requireAdmin,
  validateRegistration,
  loginLimiter
} = require("../middleware/auth.middleware");

const router = express.Router();

// Register route uses Joi validation
router.post("/register", validateRegistration, register);

// Login route uses the Rate Limiter
router.post("/login", loginLimiter, login);

// Standard protected profile
router.get("/profile", authenticateToken, getProfile);

// New Admin-Only protected route
router.get("/admin-only", authenticateToken, requireAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the admin dashboard! Only admins can see this."
  });
});

module.exports = router;