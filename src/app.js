const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const chatRoutes = require("./routes/chatRoutes");
const todoRoutes = require("./routes/todoRoutes");
const timeLocationRoutes = require("./routes/timeLocationRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
    res.json({ status: "ok", message: "AI Chatbot Backend is Running!" });
});

app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/todos", todoRoutes);
app.use("/api", timeLocationRoutes);

// 404 fallback
app.use((req, res) => {
    res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found.` });
});

// Centralized error handler
app.use((err, req, res, _next) => {
    console.error("❌ Server Error:", err.message);
    const status = err.status || 500;
    res.status(status).json({
        message: err.message || "Internal server error.",
    });
});

module.exports = app;
