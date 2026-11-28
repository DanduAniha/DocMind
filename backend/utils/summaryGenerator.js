
const genAI = require("../config/gemini");

const generateSummary = async (documentText, documentName) => {
  if (!documentText || !documentText.trim()) {
    throw new Error("Document has no readable text to summarize");
  }

  const prompt = `
You are DocMind, an AI PDF summarization assistant.

Create a clear, accurate and well-structured summary
of the uploaded document.

Document Name: ${documentName}

STRICT RULES:
1. Use ONLY the information present in the document.
2. Do not add outside knowledge or invented facts.
3. Preserve important technical terms and definitions.
4. Avoid unnecessary repetition.
5. Use simple, understandable English.
6. If a topic is unclear in the document, do not guess.

Use this structure:

# Document Summary

## 1. Overview
Explain what the document is about.

## 2. Main Topics
Explain the important topics covered.

## 3. Important Concepts
List and explain key concepts, definitions and terms.

## 4. Key Takeaways
Provide the most important points in bullet format.

## 5. Conclusion
Give a short overall conclusion.

DOCUMENT CONTENT:
${documentText}

Generate the summary now:
`;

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

      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  if (!response || !response.text) {
    throw new Error("Failed to generate document summary");
  }

  return response.text;
};

module.exports = generateSummary;
