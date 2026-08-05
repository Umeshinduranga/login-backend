const jwt = require("jsonwebtoken");

function authenticateToken(req, res, next) {
  const authorizationHeader = req.headers.authorization;
  
  if (!authorizationHeader) {
    return res.status(401).json({
      success: false,
      message: "Authorization header is required"
    });
  }
  
  const [scheme, token] = authorizationHeader.split(" ");
  
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      success: false,
      message: "Use Authorization: Bearer <token>"
    });
  }
  
  try {
    const decodedToken = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        issuer: "login-backend",
        audience: "login-backend-users"
      }
    );
    
    req.user = decodedToken;
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired. Please login again"
      });
    }
    
    return res.status(401).json({
      success: false,
      message: "Invalid authentication token"
    });
  }
}

module.exports = {
  authenticateToken
};