const ToDo = require("../models/todoModel");

// ✅ Create a new To-Do
const createToDo = async (req, res) => {
    try {
        const { userId, task } = req.body;
        const newToDo = new ToDo({ userId, task });
        await newToDo.save();
        res.json({ message: "To-Do item created!", data: newToDo });
    } catch (error) {
        res.status(500).json({ error: "Failed to create To-Do item." });
    }
};

// ✅ Get all To-Do items for a user
const getToDos = async (req, res) => {
    try {
        const { userId } = req.params;
        const todos = await ToDo.find({ userId });
        res.json(todos);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve To-Do items." });
    }
};

// ✅ Update a To-Do item
const updateToDo = async (req, res) => {
    try {
        const { id } = req.params;
        const { task, completed } = req.body;
        const updatedToDo = await ToDo.findByIdAndUpdate(id, { task, completed }, { new: true });
        res.json({ message: "To-Do item updated!", data: updatedToDo });
    } catch (error) {
        res.status(500).json({ error: "Failed to update To-Do item." });
    }
};

// ✅ Delete a To-Do item
const deleteToDo = async (req, res) => {
    try {
        const { id } = req.params;
        await ToDo.findByIdAndDelete(id);
        res.json({ message: "To-Do item deleted!" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete To-Do item." });
    }
};

module.exports = { createToDo, getToDos, updateToDo, deleteToDo };
