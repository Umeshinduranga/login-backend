const jwt = require("jsonwebtoken");
const Joi = require("joi");
const rateLimit = require("express-rate-limit");

// 1. JWT Authentication
function authenticateToken(req, res, next) {
  const authorizationHeader = req.headers.authorization;
  
  if (!authorizationHeader) {
    return res.status(401).json({ success: false, message: "Authorization header is required" });
  }
  
  const [scheme, token] = authorizationHeader.split(" ");
  
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ success: false, message: "Use Authorization: Bearer <token>" });
  }
  
  try {
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: "login-backend",
      audience: "login-backend-users"
    });
    
    req.user = decodedToken;
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Token expired. Please login again" });
    }
    return res.status(401).json({ success: false, message: "Invalid authentication token" });
  }
}

// 2. Admin Role Checker
function requireAdmin(req, res, next) {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  return res.status(403).json({ 
    success: false, 
    message: "Forbidden: Admin access required" 
  });
}

// 3. Email & Data Validation
function validateRegistration(req, res, next) {
  const schema = Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({ 
      success: false, 
      message: error.details[0].message 
    });
  }
  
  next();
}

// 4. Rate Limiter (Max 5 login attempts per 15 minutes)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 5,
  message: { 
    success: false, 
    message: "Too many login attempts from this IP, please try again after 15 minutes" 
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  authenticateToken,
  requireAdmin,
  validateRegistration,
  loginLimiter
};