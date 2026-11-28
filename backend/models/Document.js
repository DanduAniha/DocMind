
const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    // Owner of this document
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true
    },

    originalName: {
      type: String,
      required: true
    },

    fileName: {
      type: String,
      required: true
    },

    filePath: {
      type: String,
      required: true
    },

    fileSize: {
      type: Number,
      required: true
    },

    extractedText: {
      type: String,
      default: ""
    },

    chunks: [
      {
        chunkIndex: {
          type: Number
        },

        text: {
          type: String
        },

        embedding: {
          type: [Number],
          default: []
        }
      }
    ]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Document", documentSchema);
