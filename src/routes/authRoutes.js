const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/userModel");
const authMiddleware = require("../middleware/authMiddleware");
const { signToken } = require("../utils/jwt");

const router = express.Router();

const createAuthToken = (user) =>
    signToken(
        { userId: user._id.toString(), email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );

const formatUser = (user) => ({
    id: user._id.toString(),
    username: user.username,
    email: user.email,
});

// Register a new user
router.post("/register", async (req, res, next) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !username.trim()) {
            return res.status(400).json({ message: "Username is required." });
        }
        if (!email || !email.includes("@")) {
            return res.status(400).json({ message: "A valid email is required." });
        }
        if (!password || password.length < 6) {
            return res
                .status(400)
                .json({ message: "Password must be at least 6 characters." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({ message: "An account with this email already exists." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            username: username.trim(),
            email: normalizedEmail,
            password: hashedPassword,
        });

        const token = createAuthToken(newUser);
        res.status(201).json({
            message: "User registered successfully.",
            token,
            user: formatUser(newUser),
        });
    } catch (error) {
        next(error);
    }
});

// Login & generate JWT
router.post("/login", async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const token = createAuthToken(user);
        res.json({
            token,
            user: formatUser(user),
        });
    } catch (error) {
        next(error);
    }
});

// Get currently authenticated user
router.get("/me", authMiddleware, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }
        res.json({ user: formatUser(user) });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
