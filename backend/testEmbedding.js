
require("dotenv").config();

const generateEmbedding = require("./utils/embedding");

const testEmbedding = async () => {
  try {
    const sampleText =
      "Intellectual Property Rights protect inventions and creative works.";

    console.log("Generating embedding...");

    const embedding = await generateEmbedding(sampleText);

    console.log("Embedding generated successfully!");
    console.log("Vector dimensions:", embedding.length);
    console.log("First 5 values:", embedding.slice(0, 5));

  } catch (error) {
    console.error("Embedding Error:", error.message);
  }
};

testEmbedding();
