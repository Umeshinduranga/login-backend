const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/database");

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function registerUser({ name, email, password }) {
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  const [existingUsers] = await pool.execute(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [normalizedEmail]
  );

  if (existingUsers.length > 0) {
    throw createError(
      "A user with this email already exists",
      409
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const [result] = await pool.execute(
      "INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?)",
      [normalizedName, normalizedEmail, passwordHash, "user", 1]
    );
    return getUserById(result.insertId);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      throw createError(
        "A user with this email already exists",
        409
      );
    }
    throw error;
  }
}

async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  
  const [users] = await pool.execute(
    "SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = ? LIMIT 1",
    [normalizedEmail]
  );

  if (users.length === 0) {
    throw createError("Invalid email or password", 401);
  }

  const user = users[0];

  if (!user.is_active) {
    throw createError("Your account is disabled", 403);
  }

  const passwordMatches = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!passwordMatches) {
    throw createError("Invalid email or password", 401);
  }

  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
      issuer: "login-backend",
      audience: "login-backend-users"
    }
  );

  return {
    token,
    tokenType: "Bearer",
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
}

async function getUserById(userId) {
  const [users] = await pool.execute(
    "SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = ? LIMIT 1",
    [userId]
  );

  if (users.length === 0) {
    throw createError("User not found", 404);
  }

  return users[0];
}

module.exports = {
  registerUser,
  loginUser,
  getUserById
};          