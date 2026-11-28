
const fs = require("node:fs");
const fsPromises = require("node:fs/promises");

const { PDFParse } = require("pdf-parse");

const Document = require("../models/Document");
const Conversation = require("../models/Conversation");

const chunkText = require("../utils/textChunker");
const generateEmbedding = require("../utils/embedding");

// =====================================
// UPLOAD PDF DOCUMENT
// =====================================

const uploadDocument = async (req, res) => {
  let parser;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF file"
      });
    }

    console.log("Processing PDF:", req.file.originalname);

    const fileBuffer = await fsPromises.readFile(req.file.path);

    parser = new PDFParse({
      data: fileBuffer
    });

    const result = await parser.getText();
    const extractedText = result.text.trim();

    console.log("PDF text extracted successfully!");

    if (!extractedText) {
      return res.status(400).json({
        success: false,
        message: "No readable text found in this PDF"
      });
    }

    const chunks = chunkText(extractedText);

    console.log("Total chunks created:", chunks.length);

    for (const chunk of chunks) {
      chunk.embedding = await generateEmbedding(
        chunk.text,
        "RETRIEVAL_DOCUMENT"
      );
    }

    console.log("All chunk embeddings generated successfully!");

    // Save document with logged-in user ID
    const newDocument = new Document({
      user: req.user._id,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size,
      extractedText,
      chunks
    });

    const savedDocument = await newDocument.save();

    console.log("Document saved successfully:", savedDocument._id);

    return res.status(201).json({
      success: true,
      message: "PDF uploaded and processed successfully",
      document: savedDocument
    });

  } catch (error) {
    console.error("PDF Processing Error:", error);

    return res.status(500).json({
      success: false,
      message: "PDF processing failed",
      error: error.message
    });

  } finally {
    if (parser) {
      await parser.destroy().catch((error) => {
        console.error("PDF Parser Cleanup Error:", error);
      });
    }
  }
};

// =====================================
// GET LOGGED-IN USER DOCUMENTS
// =====================================

const getAllDocuments = async (req, res) => {
  try {
    const documents = await Document.find({
      user: req.user._id
    })
      .select("originalName fileSize createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: documents.length,
      documents
    });

  } catch (error) {
    console.error("Fetch Documents Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch documents"
    });
  }
};

// =====================================
// DELETE OWN DOCUMENT
// =====================================

const deleteDocument = async (req, res) => {
  try {
    const { documentId } = req.params;

    // Find only the logged-in user's document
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

    // Delete only conversations belonging to this user/document
    await Conversation.deleteMany({
      documentId: document._id,
      user: req.user._id
    });

    await Document.findOneAndDelete({
      _id: document._id,
      user: req.user._id
    });

    // Delete actual PDF file
    if (document.filePath && fs.existsSync(document.filePath)) {
      await fsPromises.unlink(document.filePath);
    }

    console.log(
      "Document deleted successfully:",
      document.originalName
    );

    return res.status(200).json({
      success: true,
      message: "Document and related chat history deleted successfully"
    });

  } catch (error) {
    console.error("Delete Document Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete document"
    });
  }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
  uploadDocument,
  getAllDocuments,
  deleteDocument
};
