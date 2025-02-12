const express = require("express");
const { createToDo, getToDos, updateToDo, deleteToDo } = require("../controllers/todoController");
const authMiddleware = require("../middleware/authMiddleware"); // Import middleware


const router = express.Router();

// ✅ Create a new To-Do
router.post("/", authMiddleware, createToDo);

// ✅ Get all To-Do items for a user
router.get("/:userId", authMiddleware, getToDos);

// ✅ Update a To-Do item
router.put("/:id", authMiddleware, updateToDo);

// ✅ Delete a To-Do item
router.delete("/:id", authMiddleware, deleteToDo);

module.exports = router;
