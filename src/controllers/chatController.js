const Conversation = require("../models/conversationModel");
const generateAIResponse = require("../config/openai");

const buildTitle = (text) => {
    const cleaned = text.trim().replace(/\s+/g, " ");
    return cleaned.length > 42 ? `${cleaned.slice(0, 42)}...` : cleaned || "New Chat";
};

const listConversations = async (req, res, next) => {
    try {
        const conversations = await Conversation.find({ userId: req.user.userId })
            .select("_id title updatedAt createdAt messages")
            .sort({ updatedAt: -1 });

        const summary = conversations.map((conv) => ({
            _id: conv._id,
            title: conv.title,
            messageCount: conv.messages.length,
            updatedAt: conv.updatedAt,
            createdAt: conv.createdAt,
        }));

        res.json(summary);
    } catch (error) {
        next(error);
    }
};

const createConversation = async (req, res, next) => {
    try {
        const title = req.body?.title?.trim() || "New Chat";
        const conversation = await Conversation.create({
            userId: req.user.userId,
            title,
            messages: [],
        });
        res.status(201).json(conversation);
    } catch (error) {
        next(error);
    }
};

const getConversationById = async (req, res, next) => {
    try {
        const conversation = await Conversation.findOne({
            _id: req.params.id,
            userId: req.user.userId,
        });
        if (!conversation) {
            return res.status(404).json({ message: "Conversation not found." });
        }
        res.json(conversation);
    } catch (error) {
        next(error);
    }
};

const deleteConversation = async (req, res, next) => {
    try {
        const deleted = await Conversation.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId,
        });
        if (!deleted) {
            return res.status(404).json({ message: "Conversation not found." });
        }
        res.json({ message: "Conversation deleted." });
    } catch (error) {
        next(error);
    }
};

const chatWithAI = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { conversationId, message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({ message: "Message cannot be empty." });
        }

        const userText = message.trim();
        let conversation = null;

        if (conversationId) {
            conversation = await Conversation.findOne({
                _id: conversationId,
                userId,
            });
            if (!conversation) {
                return res.status(404).json({ message: "Conversation not found." });
            }
        } else {
            conversation = new Conversation({
                userId,
                title: buildTitle(userText),
                messages: [],
            });
        }

        const { reply, toolUsed } = await generateAIResponse(
            userText,
            userId,
            conversation.messages
        );

        if (conversation.messages.length === 0 && conversation.title === "New Chat") {
            conversation.title = buildTitle(userText);
        }

        conversation.messages.push({ role: "user", content: userText });
        conversation.messages.push({
            role: "assistant",
            content: reply,
            toolUsed: toolUsed || null,
        });

        await conversation.save();

        res.json({
            conversationId: conversation._id,
            title: conversation.title,
            reply,
            toolUsed,
            messages: conversation.messages,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    listConversations,
    createConversation,
    getConversationById,
    deleteConversation,
    chatWithAI,
};
