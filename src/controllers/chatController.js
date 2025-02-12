const Conversation = require("../models/conversationModel");
const generateAIResponse = require("../config/openai");

const chatWithAI = async (req, res) => {
    try {
        const { userId, userMessage } = req.body;

        // Get conversation history
        const conversation = await Conversation.findOne({ userId });
        const history = conversation ? conversation.messages : [];

        // Get AI response or function result
        const botMessage = await generateAIResponse(userMessage, userId, history);

        // Save conversation
        let updatedConversation;
        if (!conversation) {
            updatedConversation = new Conversation({ userId, messages: [] });
        } else {
            updatedConversation = conversation;
        }

        updatedConversation.messages.push({ sender: "user", text: userMessage });
        updatedConversation.messages.push({ sender: "bot", text: botMessage });

        await updatedConversation.save();

        res.json({ userMessage, botMessage });
    } catch (error) {
        console.error("❌ Chatbot Error:", error);
        res.status(500).json({ error: "Failed to process the chat." });
    }
};

module.exports = { chatWithAI };
