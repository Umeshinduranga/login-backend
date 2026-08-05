const authService = require("../service/auth.service");

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    // if user blank any of these this will return error.
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }
    
    //pw need 6 characters at least.
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters"
      });
    }
    
    const user = await authService.registerUser({
      name,
      email,
      password
    });
    
    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {user}
    });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }
    
    const result = await authService.loginUser({
      email,
      password
    });
    
    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: result
    });
  } catch (error) {
    return next(error);
  }
}

async function getProfile(req, res, next) {
  try {
    const user = await authService.getUserById(
      req.user.userId
    );
    
    return res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: {user}
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  getProfile
};