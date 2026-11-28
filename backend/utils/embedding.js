
const genAI = require("../config/gemini");

const generateEmbedding = async (
  text,
  taskType = "RETRIEVAL_DOCUMENT"
) => {
  const response = await genAI.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
    config: {
      taskType: taskType,
      outputDimensionality: 768
    }
  });

  return response.embeddings[0].values;
};

module.exports = generateEmbedding;
