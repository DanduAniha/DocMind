
const mongoose = require("mongoose");
const Document = require("../models/Document");

const generateComparison = require("../utils/comparisonGenerator");

// =====================================
// COMPARE TWO PDF DOCUMENTS
// =====================================

const compareDocumentsController = async (req, res) => {
  try {
    const { documentAId, documentBId } = req.body;

    if (!documentAId || !documentBId) {
      return res.status(400).json({
        success: false,
        message: "Please select two documents to compare."
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(documentAId) ||
      !mongoose.Types.ObjectId.isValid(documentBId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID."
      });
    }

    if (documentAId === documentBId) {
      return res.status(400).json({
        success: false,
        message: "Please select two different documents."
      });
    }

    console.log("Fetching documents for comparison...");

    // Both documents must belong to logged-in user
    const [documentA, documentB] = await Promise.all([
      Document.findOne({
        _id: documentAId,
        user: req.user._id
      }),

      Document.findOne({
        _id: documentBId,
        user: req.user._id
      })
    ]);

    if (!documentA || !documentB) {
      return res.status(404).json({
        success: false,
        message: "One or both documents were not found."
      });
    }

    if (
      !documentA.extractedText ||
      !documentA.extractedText.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: `${documentA.originalName} has no readable text.`
      });
    }

    if (
      !documentB.extractedText ||
      !documentB.extractedText.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: `${documentB.originalName} has no readable text.`
      });
    }

    console.log(
      `Comparing ${documentA.originalName} and ${documentB.originalName}`
    );

    const comparison = await generateComparison(
      documentA.extractedText,
      documentA.originalName,
      documentB.extractedText,
      documentB.originalName
    );

    console.log("Document comparison completed successfully!");

    return res.status(200).json({
      success: true,
      message: "Documents compared successfully!",

      documents: {
        documentA: {
          id: documentA._id,
          name: documentA.originalName
        },

        documentB: {
          id: documentB._id,
          name: documentB.originalName
        }
      },

      comparison
    });

  } catch (error) {
    console.error("Document Comparison Error:", error);

    if (
      error.status === 429 ||
      error.message?.includes("RESOURCE_EXHAUSTED")
    ) {
      return res.status(429).json({
        success: false,
        message: "AI request limit exceeded. Please try again later."
      });
    }

    if (
      error.status === 503 ||
      error.message?.includes("UNAVAILABLE")
    ) {
      return res.status(503).json({
        success: false,
        message: "AI service is temporarily unavailable."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to compare documents."
    });
  }
};

// =====================================
// EXPORT CONTROLLER
// =====================================

module.exports = {
  compareDocumentsController
};
