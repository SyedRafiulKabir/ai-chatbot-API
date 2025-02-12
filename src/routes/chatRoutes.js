const express = require("express");
const { chatWithAI, getConversation } = require("../controllers/chatController");

const router = express.Router();

router.get("/history/:userId", async (req, res) => {
    try {
        const { userId } = req.params;
        const history = await getConversation(userId);
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post("/chat", chatWithAI);

module.exports = router;
