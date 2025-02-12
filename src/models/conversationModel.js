const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
    {
        userId: { type: String, required: true }, // Unique identifier for the user
        messages: [
            {
                sender: { type: String, enum: ["user", "bot"], required: true },
                text: { type: String, required: true },
                timestamp: { type: Date, default: Date.now },
            },
        ],
    },
    { timestamps: true }
);

const Conversation = mongoose.model("Conversation", conversationSchema);

module.exports = Conversation;
