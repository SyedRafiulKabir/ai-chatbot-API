const ToDo = require("../models/todoModel");

const createToDo = async (req, res, next) => {
    try {
        const { task } = req.body;
        if (!task || !task.trim()) {
            return res.status(400).json({ message: "Task description is required." });
        }

        const newToDo = await ToDo.create({
            userId: req.user.userId,
            task: task.trim(),
        });
        res.status(201).json({ message: "To-Do item created!", data: newToDo });
    } catch (error) {
        next(error);
    }
};

const getToDos = async (req, res, next) => {
    try {
        if (req.params.userId && req.params.userId !== req.user.userId) {
            return res.status(403).json({ message: "Forbidden: cannot access another user's To-Dos." });
        }

        const todos = await ToDo.find({ userId: req.user.userId }).sort({
            createdAt: -1,
        });
        res.json(todos);
    } catch (error) {
        next(error);
    }
};

const updateToDo = async (req, res, next) => {
    try {
        const updates = {};
        if (typeof req.body.task === "string" && req.body.task.trim()) {
            updates.task = req.body.task.trim();
        }
        if (typeof req.body.completed === "boolean") {
            updates.completed = req.body.completed;
        }

        const updatedToDo = await ToDo.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.userId },
            updates,
            { new: true }
        );

        if (!updatedToDo) {
            return res.status(404).json({ message: "To-Do item not found." });
        }
        res.json({ message: "To-Do item updated!", data: updatedToDo });
    } catch (error) {
        next(error);
    }
};

const deleteToDo = async (req, res, next) => {
    try {
        const deleted = await ToDo.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId,
        });
        if (!deleted) {
            return res.status(404).json({ message: "To-Do item not found." });
        }
        res.json({ message: "To-Do item deleted!" });
    } catch (error) {
        next(error);
    }
};

module.exports = { createToDo, getToDos, updateToDo, deleteToDo };
