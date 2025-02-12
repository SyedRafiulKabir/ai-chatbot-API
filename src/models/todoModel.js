const mongoose = require("mongoose");

const ToDoSchema = new mongoose.Schema({
    userId: { type: String, required: true }, 
    task: { type: String, required: true },  
    completed: { type: Boolean, default: false },  
    createdAt: { type: Date, default: Date.now },  
});

module.exports = mongoose.model("ToDo", ToDoSchema);
