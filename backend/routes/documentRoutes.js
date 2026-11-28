
const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const protect = require("../middleware/authMiddleware");

const {
  uploadDocument,
  getAllDocuments,
  deleteDocument
} = require("../controllers/documentController");

const {
  compareDocumentsController
} = require("../controllers/compareController");

const {
  summarizeDocument,
  downloadSummary
} = require("../controllers/summaryController");

// Protect all document routes
router.use(protect);

// Upload PDF
router.post("/", upload.single("pdf"), uploadDocument);

// Get all documents
router.get("/", getAllDocuments);

// Compare two PDF documents
router.post("/compare", compareDocumentsController);

// Generate PDF Summary
router.post("/:documentId/summary", summarizeDocument);

// Download Summary PDF
router.post("/:documentId/summary/download", downloadSummary);

// Delete a document
router.delete("/:documentId", deleteDocument);

module.exports = router;
