
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Document = require("./models/Document");
const generateEmbedding = require("./utils/embedding");

const generateDocumentEmbeddings = async () => {
  try {
    await connectDB();

    // Find documents whose chunks don't have embeddings yet
    const documents = await Document.find({
      "chunks.0": { $exists: true }
    });

    if (documents.length === 0) {
      console.log("No documents found!");
      return;
    }

    for (const document of documents) {
      console.log("\nProcessing:", document.originalName);

      let updated = false;

      for (const chunk of document.chunks) {
        if (chunk.embedding && chunk.embedding.length > 0) {
          continue;
        }

        console.log("Generating embedding for chunk:", chunk.chunkIndex);

        const embedding = await generateEmbedding(chunk.text);

        chunk.embedding = embedding;
        updated = true;
      }

      if (updated) {
        await document.save();
        console.log("Embeddings saved successfully!");
      }
    }

    console.log("\nAll document embeddings processed!");

  } catch (error) {
    console.error("Embedding generation failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

generateDocumentEmbeddings();
