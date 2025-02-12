const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./src/config/db");
const todoRoutes = require("./src/routes/todoRoutes"); 
const timeLocationRoutes = require("./src/routes/timeLocationRoutes");
const authRoutes = require("./src/routes/authRoutes");



// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/todos", todoRoutes); 
app.use("/api", timeLocationRoutes);

// Define a test route
app.get("/", (req, res) => {
    res.send("Chatbot Backend is Running!");
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
