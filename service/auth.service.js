const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const authRepo = require("../repository/auth.repository");

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function registerUser({ name, email, password }) {
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await authRepo.findUserByEmail(normalizedEmail);

  if (existingUser) {
    throw createError("A user with this email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const insertId = await authRepo.createUser(normalizedName, normalizedEmail, passwordHash);
    const newUser = await authRepo.findUserById(insertId);
    
    if (!newUser) {
      throw createError("User creation failed", 500);
    }
    
    return newUser;
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      throw createError("A user with this email already exists", 409);
    }
    throw error;
  }
}

async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  
  const user = await authRepo.findUserByEmail(normalizedEmail);

  if (!user) {
    throw createError("Invalid email or password", 401);
  }

  if (!user.is_active) {
    throw createError("Your account is disabled", 403);
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatches) {
    throw createError("Invalid email or password", 401);
  }

  // 15-Minute Access Token
  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "15m", issuer: "login-backend", audience: "login-backend-users" }
  );

  // 7-Day Refresh Token (Requires JWT_REFRESH_SECRET in your .env file)
  const refreshToken = jwt.sign(
    { userId: user.id },
    process.env.JWT_REFRESH_SECRET || "fallback_refresh_secret",
    { expiresIn: "7d" }
  );

  return {
    token,
    refreshToken,
    tokenType: "Bearer",
    expiresIn: "15m",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
}

async function getUserById(userId) {
  const user = await authRepo.findUserById(userId);

  if (!user) {
    throw createError("User not found", 404);
  }

  return user;
}

module.exports = {
  registerUser,
  loginUser,
  getUserById
};