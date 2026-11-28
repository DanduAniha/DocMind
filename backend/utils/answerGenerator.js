
const genAI = require("../config/gemini");

const generateAnswer = async (question, relevantChunks) => {

  // Step 1: Prepare retrieved chunks as context
  const context = relevantChunks
    .map((chunk, index) => {
      return `
Source ${index + 1}: ${chunk.documentName}
Chunk: ${chunk.chunkIndex}
Content:
${chunk.text}
`;
    })
    .join("\n");

  // Step 2: Prepare prompt for Gemini
  const prompt = `
You are DocMind, an AI document assistant.

Answer the user's question using ONLY the
provided document context.

Rules:
1. Do not use outside knowledge.
2. If the answer is not available in the context,
   clearly say that the information is not found
   in the uploaded document.
3. Give a clear and simple answer.
4. Do not invent facts.
5. Mention the source document name.

Document Context:
${context}

User Question:
${question}

Answer:
`;

  // Step 3: Generate answer using Gemini with retry
  let response;
  const maxRetries = 3;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      response = await genAI.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt
      });

      break;

    } catch (error) {

      const errorMessage = error.message || "";

      const isTemporaryError =
        errorMessage.includes("503") ||
        errorMessage.includes("UNAVAILABLE");

      if (!isTemporaryError || attempt === maxRetries) {
        throw error;
      }

      const delay = 2000 * Math.pow(2, attempt - 1);

      console.log(
        `Gemini temporarily unavailable. Retry ${attempt}/${maxRetries} after ${delay}ms`
      );

      await new Promise(resolve =>
        setTimeout(resolve, delay)
      );
    }
  }

  // Step 4: Return generated answer
  return response.text;
};

module.exports = generateAnswer;
