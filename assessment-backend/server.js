require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

// =============================
// IMPORT ROUTES
// =============================
const authRoutes = require("./routes/authRoutes");
const studentAuthRoutes = require("./routes/studentAuthRoutes");
const studentRoutes = require("./routes/studentRoutes");
const questionRoutes = require("./routes/questionRoutes");
const assessmentRoutes = require("./routes/assessmentRoutes");
const resultRoutes = require("./routes/resultRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

// =============================
// CREATE APP
// =============================
const app = express();

// =============================
// CONNECT DATABASE
// =============================
connectDB();

// =============================
// MIDDLEWARE
// =============================
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

// =============================
// REQUEST LOGGER
// =============================
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// =============================
// DEFAULT ROUTE
// =============================
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Programming Assessment Backend Running 🚀",
  });
});

// =============================
// API ROUTES
// =============================
app.use("/api/auth", authRoutes);

app.use(
  "/api/student-auth",
  studentAuthRoutes
);

app.use(
  "/api/students",
  studentRoutes
);

app.use(
  "/api/questions",
  questionRoutes
);

app.use(
  "/api/assessments",
  assessmentRoutes
);

app.use(
  "/api/results",
  resultRoutes
);

app.use(
  "/api/dashboard",
  dashboardRoutes
);

// =============================
// 404 ROUTE
// =============================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route Not Found",
    route: req.originalUrl,
  });
});

// =============================
// ERROR HANDLER
// =============================
app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err);

  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// =============================
// START SERVER
// =============================
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
}); 