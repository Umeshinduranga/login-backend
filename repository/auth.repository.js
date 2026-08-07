const { pool } = require("../config/database");

async function findUserByEmail(email) {
  const [users] = await pool.execute(
    "SELECT * FROM users WHERE email = ? LIMIT 1",
    [email]
  );
  return users[0];
}

async function findUserById(id) {
  const [users] = await pool.execute(
    "SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = ? LIMIT 1",
    [id]
  );
  return users[0];
}

async function createUser(name, email, passwordHash) {
  const [result] = await pool.execute(
    "INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?)",
    [name, email, passwordHash, "user", 1]
  );
  return result.insertId;
}

module.exports = {
  findUserByEmail,
  findUserById,
  createUser
};