
const genAI = require("../config/gemini");

// =====================================
// COMPARE TWO PDF DOCUMENTS
// =====================================

const compareDocuments = async (
  documentAText,
  documentAName,
  documentBText,
  documentBName
) => {

  if (!documentAText || !documentAText.trim()) {
    throw new Error("First document has no readable text");
  }

  if (!documentBText || !documentBText.trim()) {
    throw new Error("Second document has no readable text");
  }

  const prompt = `
You are DocMind, an expert AI document comparison assistant.

Your task is to carefully compare two PDF documents.

DOCUMENT A: ${documentAName}

DOCUMENT B: ${documentBName}

STRICT RULES:
1. Use ONLY information available in both documents.
2. Never invent facts or add outside knowledge.
3. Identify genuinely common topics.
4. Clearly explain differences between the documents.
5. Identify topics present in Document A but missing in Document B.
6. Identify topics present in Document B but missing in Document A.
7. Do not assume that a missing topic means it is incorrect.
8. Use simple and understandable English.
9. Avoid unnecessary repetition.
10. If information is insufficient, mention it clearly.

Generate the comparison using this exact structure:

# Document Comparison Report

## 1. Overview
Briefly introduce both documents.

## 2. Common Topics
List the topics and concepts covered in both documents.

## 3. Major Differences
Explain the important differences between the documents.

## 4. Topics Only in Document A
List important topics found only in Document A.

## 5. Topics Only in Document B
List important topics found only in Document B.

## 6. Comparison Summary
Explain which topics overlap and how the documents differ.

## 7. Conclusion
Provide a short overall conclusion.

DOCUMENT A CONTENT:
${documentAText}

DOCUMENT B CONTENT:
${documentBText}

Generate an accurate comparison report now.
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
        `Gemini unavailable. Retry ${attempt}/${maxRetries} after ${delay}ms`
      );

      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  if (!response || !response.text) {
    throw new Error("Failed to generate comparison report");
  }

  return response.text;
};

module.exports = compareDocuments;
