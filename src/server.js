require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const registrationRoutes = require("./routes/registrationRoutes");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/workshop_funnel";

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: "*" })); // Allow frontend (adjust origin in production)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api", registrationRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Workshop Funnel API is running 🚀" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ─── Connect to MongoDB & Start Server ────────────────────────────────────────
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log(`✅ MongoDB connected: ${MONGO_URI}`);
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📋 Register endpoint: POST http://localhost:${PORT}/api/register`);
      console.log(`📊 All registrations: GET  http://localhost:${PORT}/api/registrations`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });
