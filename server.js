require("dotenv").config(); // load env variables
const express = require("express");
const authRoutes = require("./routes/auth.routes");
const { testDatabaseConnection } = require("./config/database");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from .env");
}

//Allow to read json data sent by user.
app.use(express.json());

app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Login backend is running"
  });
});

app.use("/api/auth", authRoutes);

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

app.use((error, req, res, next) => {
  console.error(error);
  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Internal server error"
  });
});

async function startServer() {
  try {
    await testDatabaseConnection();
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error.message);
    process.exit(1);
  }
}

startServer();