require("dotenv").config({ path: require("path").join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const usersRoutes = require("./routes/usersRoutes");
const incidentsRoutes = require("./routes/incidentsRoutes");
const logsRoutes = require("./routes/logsRoutes");

const app = express();
const PORT = process.env.PORT || 3000;
const pool = require("./db/db");

const allowedOrigins = [
  "http://localhost:5173",
  "http://10.0.30.10:5173"
];

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Ikke tillatt av CORS"));
  }
}));

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ message: "API fungerer" });
});

app.get("/api/health/db", async (req, res) => {
  try {
    await pool.execute("SELECT 1");
    res.json({ message: "Database fungerer" });
  } catch (error) {
    console.error("Database health error:", error);
    res.status(503).json({
      message: "API fungerer, men databasen er ikke tilgjengelig",
      error: error.code || "DB_ERROR"
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/incidents", incidentsRoutes);
app.use("/api/logs", logsRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route ikke funnet" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server kjorer pa http://0.0.0.0:${PORT}`);
});
