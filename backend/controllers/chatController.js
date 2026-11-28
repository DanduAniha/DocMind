
const Document = require("../models/Document");
const Conversation = require("../models/Conversation");

const generateEmbedding = require("../utils/embedding");
const generateAnswer = require("../utils/answerGenerator");

// =====================================
// CALCULATE COSINE SIMILARITY
// =====================================

const cosineSimilarity = (vectorA, vectorB) => {
  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < vectorA.length; i++) {
    dotProduct += vectorA[i] * vectorB[i];
    magnitudeA += vectorA[i] * vectorA[i];
    magnitudeB += vectorB[i] * vectorB[i];
  }

  const denominator =
    Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB);

  if (denominator === 0) return 0;

  return dotProduct / denominator;
};

// =====================================
// CHAT WITH DOCUMENT
// =====================================

const chatWithDocument = async (req, res) => {
  try {
    const { question, documentId, conversationId } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a question"
      });
    }

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "Please provide a document ID"
      });
    }

    // Find document belonging to logged-in user
    const document = await Document.findOne({
      _id: documentId,
      user: req.user._id
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    // Generate query embedding
    const queryEmbedding = await generateEmbedding(
      question,
      "RETRIEVAL_QUERY"
    );

    // Find relevant chunks
    const relevantChunks = [];

    for (const chunk of document.chunks) {
      if (!chunk.embedding || chunk.embedding.length === 0) {
        continue;
      }

      const score = cosineSimilarity(
        queryEmbedding,
        chunk.embedding
      );

      relevantChunks.push({
        documentName: document.originalName,
        chunkIndex: chunk.chunkIndex,
        text: chunk.text,
        score
      });
    }

    relevantChunks.sort((a, b) => b.score - a.score);

    const topChunks = relevantChunks.slice(0, 5);

    if (topChunks.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No embedded content found in this document"
      });
    }

    // Generate AI answer
    const answer = await generateAnswer(question, topChunks);

    const sources = topChunks.map((chunk) => ({
      documentName: chunk.documentName,
      chunkIndex: chunk.chunkIndex,
      score: chunk.score
    }));

    // Find existing conversation or create new one
    let conversation;

    if (conversationId) {
      conversation = await Conversation.findOne({
        _id: conversationId,
        documentId: document._id,
        user: req.user._id
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found"
        });
      }
    } else {
      conversation = new Conversation({
        user: req.user._id,
        documentId: document._id,
        documentName: document.originalName,
        messages: []
      });
    }

    // Save user question
    conversation.messages.push({
      role: "user",
      text: question
    });

    // Save AI answer
    conversation.messages.push({
      role: "assistant",
      text: answer,
      sources
    });

    await conversation.save();

    console.log(
      "Conversation saved successfully:",
      conversation._id
    );

    return res.status(200).json({
      success: true,
      question,
      documentName: document.originalName,
      answer,
      sources,
      conversationId: conversation._id
    });

  } catch (error) {
    console.error("Chat Error:", error);

    if (
      error.status === 429 ||
      error.message?.includes("RESOURCE_EXHAUSTED")
    ) {
      return res.status(429).json({
        success: false,
        message:
          "AI request limit exceeded. Please try again after some time."
      });
    }

    if (
      error.status === 503 ||
      error.message?.includes("UNAVAILABLE")
    ) {
      return res.status(503).json({
        success: false,
        message:
          "AI service is temporarily unavailable. Please try again later."
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Something went wrong while processing your question."
    });
  }
};

// =====================================
// GET LOGGED-IN USER CHAT HISTORY
// =====================================

const getChatHistory = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      user: req.user._id
    })
      .select("documentId documentName messages createdAt updatedAt")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: conversations.length,
      conversations
    });

  } catch (error) {
    console.error("Chat History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch chat history"
    });
  }
};

// =====================================
// DELETE OWN CONVERSATION
// =====================================

const deleteConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findOneAndDelete({
      _id: conversationId,
      user: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Conversation deleted successfully"
    });

  } catch (error) {
    console.error("Delete Conversation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete conversation"
    });
  }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
  chatWithDocument,
  getChatHistory,
  deleteConversation
};
