
const Document = require("../models/Document");
const PDFDocument = require("pdfkit");

const generateSummary = require("../utils/summaryGenerator");

// =====================================
// GENERATE PDF SUMMARY
// =====================================

const summarizeDocument = async (req, res) => {
  try {
    const { documentId } = req.params;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "Please provide a document ID"
      });
    }

    // Only own document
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

    if (
      !document.extractedText ||
      !document.extractedText.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "No readable text found in this document"
      });
    }

    console.log("Generating summary for:", document.originalName);

    const summary = await generateSummary(
      document.extractedText,
      document.originalName
    );

    console.log("PDF summary generated successfully!");

    return res.status(200).json({
      success: true,
      message: "PDF summary generated successfully",
      documentId: document._id,
      documentName: document.originalName,
      summary
    });

  } catch (error) {
    console.error("PDF Summary Error:", error);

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
      message: "Failed to generate PDF summary"
    });
  }
};

// =====================================
// DOWNLOAD GENERATED SUMMARY AS PDF
// =====================================

const downloadSummary = async (req, res) => {
  try {
    const { documentId } = req.params;
    const { summary } = req.body;

    if (!summary || !summary.trim()) {
      return res.status(400).json({
        success: false,
        message: "Summary content is required"
      });
    }

    // Only download for own document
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

    const pdf = new PDFDocument({
      size: "A4",
      margins: {
        top: 60,
        bottom: 60,
        left: 55,
        right: 55
      },
      bufferPages: true
    });

    const safeName = document.originalName
      .replace(/\.pdf$/i, "")
      .replace(/[^a-zA-Z0-9_-]/g, "_");

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeName}_Summary.pdf"`
    );

    pdf.on("error", (error) => {
      console.error("PDF Creation Error:", error);

      if (!res.headersSent) {
        res.status(500).end();
      } else {
        res.destroy(error);
      }
    });

    pdf.pipe(res);

    pdf
      .font("Helvetica-Bold")
      .fontSize(22)
      .text("DocMind - PDF Summary", {
        align: "center"
      });

    pdf.moveDown(0.7);

    pdf
      .font("Helvetica")
      .fontSize(11)
      .fillColor("#555555")
      .text(`Document: ${document.originalName}`, {
        align: "center"
      });

    pdf.moveDown(1.5);

    pdf
      .moveTo(55, pdf.y)
      .lineTo(540, pdf.y)
      .strokeColor("#cccccc")
      .stroke();

    pdf.moveDown(1.5);

    const cleanSummary = summary
      .replace(/^#{1,6}\s*/gm, "")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\*(.*?)\*/g, "$1")
      .replace(/^[-*]\s+/gm, "• ")
      .replace(/```/g, "");

    pdf
      .font("Helvetica")
      .fontSize(11)
      .fillColor("#222222")
      .text(cleanSummary, {
        align: "left",
        lineGap: 5,
        paragraphGap: 8
      });

    pdf.end();

    console.log("Summary PDF download generated successfully!");

  } catch (error) {
    console.error("Download Summary Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Failed to download summary PDF"
      });
    }
  }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
  summarizeDocument,
  downloadSummary
};
