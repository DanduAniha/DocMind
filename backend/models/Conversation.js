
const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    // Owner of this conversation
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true
    },

    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true
    },

    documentName: {
      type: String,
      required: true
    },

    messages: [
      {
        role: {
          type: String,
          enum: ["user", "assistant"],
          required: true
        },

        text: {
          type: String,
          required: true
        },

        sources: [
          {
            documentName: String,
            chunkIndex: Number,
            score: Number
          }
        ],

        createdAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "Conversation",
  conversationSchema
);
