
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  chatWithDocument,
  getChatHistory,
  deleteConversation
} = require("../controllers/chatController");

// Protect all chat routes
router.use(protect);

// Send message to AI
router.post("/", chatWithDocument);

// Get all chat conversations
router.get("/history", getChatHistory);

// Delete a conversation
router.delete("/history/:conversationId", deleteConversation);

module.exports = router;
