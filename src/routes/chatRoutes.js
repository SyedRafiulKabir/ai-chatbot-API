const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
    listConversations,
    createConversation,
    getConversationById,
    deleteConversation,
    chatWithAI,
} = require("../controllers/chatController");

const router = express.Router();

router.use(authMiddleware);

router.get("/conversations", listConversations);
router.post("/conversations", createConversation);
router.get("/conversations/:id", getConversationById);
router.delete("/conversations/:id", deleteConversation);
router.post("/", chatWithAI);

module.exports = router;
