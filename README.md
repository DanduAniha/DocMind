# 🧠 DocMind – AI-Powered PDF Document Assistant

DocMind is a full-stack **Retrieval-Augmented Generation (RAG)** application. Upload PDFs, ask questions and get answers grounded in the document with source references, generate downloadable summaries, and compare two documents side by side.

Built with the MERN stack, **MongoDB Atlas Vector Search** for semantic retrieval, and the **Google Gemini API** for embeddings and answer generation.

<!-- Add after deployment: **🔗 Live Demo:** https://your-app.vercel.app -->

---

## 📑 Table of Contents

- [Features](#-features)
- [RAG Architecture](#-system-architecture--retrieval-augmented-generation-rag)
- [Tech Stack](#️-tech-stack)
- [Design Decisions](#️-design-decisions)
- [Project Structure](#️-project-structure)
- [Installation and Setup](#️-installation-and-setup)
- [API Endpoints](#-api-endpoints)
- [Security](#-security-implementation)
- [Screenshots](#-application-screenshots)
- [Future Enhancements](#-future-enhancements)

---

## 🚀 Features

| Area | What it does |
| ---- | ------------ |
| 📄 **Document management** | Upload PDFs, extract text, split into chunks, view and delete documents |
| 🤖 **AI chat (RAG)** | Ask questions about a PDF, get context-based answers with source information |
| 🔎 **Semantic search** | Chunk and query embeddings compared using MongoDB Atlas Vector Search |
| 📝 **Summarization** | Generate an AI summary of a document and download it as a PDF |
| ⚖️ **Comparison** | Select two PDFs and get a report of their similarities and differences |
| 💬 **Chat history** | Separate conversation history per document, resume any past conversation, delete conversations |
| 🔐 **Authentication** | Register and login with bcrypt-hashed passwords and JWT, user-specific documents and chats |

---

## 🧠 System Architecture – Retrieval-Augmented Generation (RAG)

### Step 1: Document Ingestion

1. User uploads a PDF.
2. Backend extracts the text using `pdf-parse`.
3. Text is split into overlapping chunks.
4. Each chunk is converted into a vector using the Gemini embedding model.
5. Chunks and their embeddings are stored in MongoDB.

### Step 2: Query Embedding

1. User asks a question about a document.
2. The question is converted into a vector using the same embedding model.

### Step 3: Vector Similarity Search

1. The query vector is sent to MongoDB Atlas Vector Search.
2. Atlas compares it with the stored chunk vectors using cosine similarity.
3. The top 5 most similar chunks are retrieved as context.

### Step 4: LLM Response Generation

1. The retrieved chunks and the user's question are sent to Gemini in a single prompt.
2. Gemini answers using only the provided context.
3. The answer and its source chunks are shown to the user.

### Complete RAG Workflow

```
              DOCUMENT INGESTION
                      |
                 Upload PDF
                      |
                Text Extraction
                      |
                   Chunking
                      |
             Gemini Embeddings
                      |
             Store in MongoDB
                      |
              Vector Index
                      |
        ---------------------------
                      |
                USER QUERY
                      |
             Question Embedding
                      |
          MongoDB Atlas Vector Search
                      |
          Retrieve Relevant Chunks
                      |
             Context + Question
                      |
                Gemini LLM
                      |
             Generated Answer
                      |
              Display to User
```

---

## 🛠️ Tech Stack

| Category        | Technologies                         |
| --------------- | ------------------------------------ |
| Frontend        | React.js, Vite, CSS                  |
| Backend         | Node.js, Express.js                  |
| Database        | MongoDB, Mongoose                    |
| Vector Search   | MongoDB Atlas Vector Search          |
| AI & LLM        | Google Gemini API                    |
| Embeddings      | gemini-embedding-001                 |
| AI Architecture | Retrieval-Augmented Generation (RAG) |
| Authentication  | JWT, bcrypt                          |
| PDF Processing  | pdf-parse, PDFKit                    |
| API Testing     | Postman                              |
| Version Control | Git, GitHub                          |

<!-- Add the exact Gemini LLM model name used for answers, e.g. in the AI & LLM row -->

---

## ⚙️ Design Decisions

| Parameter            | Configuration               |
| -------------------- | --------------------------- |
| Embedding Model      | gemini-embedding-001        |
| Embedding Dimensions | 768                         |
| Chunk Size           | 1500 characters             |
| Chunk Overlap        | 150 characters (10%)        |
| Vector Database      | MongoDB Atlas               |
| Similarity Metric    | Cosine similarity           |
| Top-K Retrieval      | 5 chunks                    |
| LLM                  | Google Gemini               |

### Why these values?

- **Chunk size (1500 characters):** roughly a paragraph or two (about 250 words). Large enough to keep a complete idea together, small enough that five chunks fit comfortably in the LLM prompt.
- **Chunk overlap (150 characters):** stops a sentence or idea from being cut in half at a chunk boundary, so the context is not lost between neighbouring chunks.
- **Embedding dimensions (768):** `gemini-embedding-001` supports reduced output sizes. 768 dimensions keeps vectors smaller than the full-size output, which reduces storage and speeds up search, with little loss in retrieval quality for document Q&A.
- **Cosine similarity:** compares the direction of two vectors rather than their length, which suits text embeddings where meaning matters more than magnitude.
- **Top-K = 5:** too few chunks can miss the answer, too many add irrelevant text to the prompt and increase the chance of a confused answer.

### Hallucination Handling

DocMind uses a context-based prompting strategy. The model is instructed to answer only from the retrieved chunks. If the answer is not in the context, it must reply:

> "The information is not found in the uploaded document."

This keeps answers grounded in the uploaded document.

---

## 🏗️ Project Structure

```
DocMind/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── documentController.js
│   │   ├── chatController.js
│   │   ├── summaryController.js
│   │   └── compareController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── upload.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Document.js
│   │   └── Conversation.js
│   │
│   ├── routes/
│   ├── utils/
│   ├── uploads/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── screenshots/
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Google Gemini API key
- Git

### 1. Clone the repository

```bash
git clone https://github.com/DanduAniha/DocMind.git
cd DocMind
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
```

Start the backend:

```bash
npm run dev
```

### 3. Create the Atlas Vector Search index

In MongoDB Atlas, create a Vector Search index on the collection that stores the chunk embeddings. The index must match the embedding size used in this project:

```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 768,
      "similarity": "cosine"
    }
  ]
}
```

> Use the same field name that your chunk schema uses for the embedding array.

### 4. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL shown by Vite, usually `http://localhost:5173`.

---

## 🔗 API Endpoints

All protected endpoints require a valid JWT token:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

### Authentication

| Method | Endpoint             | Description         |
| ------ | -------------------- | ------------------- |
| POST   | `/api/auth/register` | Register a new user |
| POST   | `/api/auth/login`    | Authenticate user   |

### Documents

| Method | Endpoint                                      | Description             |
| ------ | --------------------------------------------- | ----------------------- |
| POST   | `/api/documents`                              | Upload a PDF            |
| GET    | `/api/documents`                              | Retrieve user documents |
| DELETE | `/api/documents/:documentId`                  | Delete a document       |
| POST   | `/api/documents/compare`                      | Compare two PDFs        |
| POST   | `/api/documents/:documentId/summary`          | Generate PDF summary    |
| POST   | `/api/documents/:documentId/summary/download` | Download summary PDF    |

### Chat

| Method | Endpoint                            | Description               |
| ------ | ----------------------------------- | ------------------------- |
| POST   | `/api/chat`                         | Ask questions about a PDF |
| GET    | `/api/chat/history`                 | Retrieve chat history     |
| DELETE | `/api/chat/history/:conversationId` | Delete a conversation     |

---

## 🔒 Security Implementation

- Passwords are hashed with bcrypt before being stored.
- JWT tokens authenticate users and protect backend routes.
- Documents and conversations are linked to their owner, so users only see their own data.
- API keys and environment variables are excluded from version control via `.gitignore`.

---

## 📸 Application Screenshots

### Login & Registration

[![Login](https://github.com/DanduAniha/DocMind/raw/main/screenshots/login.png)](https://github.com/DanduAniha/DocMind/blob/main/screenshots/login.png)

### Dashboard

[![Dashboard](https://github.com/DanduAniha/DocMind/raw/main/screenshots/dashboard.png)](https://github.com/DanduAniha/DocMind/blob/main/screenshots/dashboard.png)

### AI PDF Chat

[![Document Chat](https://github.com/DanduAniha/DocMind/raw/main/screenshots/document-chat.png)](https://github.com/DanduAniha/DocMind/blob/main/screenshots/document-chat.png)

### My Documents

[![My Documents](https://github.com/DanduAniha/DocMind/raw/main/screenshots/my-documents.png)](https://github.com/DanduAniha/DocMind/blob/main/screenshots/my-documents.png)

### AI Summary

[![AI Summary](https://github.com/DanduAniha/DocMind/raw/main/screenshots/ai-summary.png)](https://github.com/DanduAniha/DocMind/blob/main/screenshots/ai-summary.png)

### PDF Comparison

[![PDF Comparison](https://github.com/DanduAniha/DocMind/raw/main/screenshots/pdf-comparison.png)](https://github.com/DanduAniha/DocMind/blob/main/screenshots/pdf-comparison.png)

### Chat History

[![Chat History](https://github.com/DanduAniha/DocMind/raw/main/screenshots/chat-history.png)](https://github.com/DanduAniha/DocMind/blob/main/screenshots/chat-history.png)

---

<!--
## 📊 Evaluation
Tested on [X] PDFs with [Y] questions.
- Average response time: [Z] seconds
- Answers grounded in the correct source chunk: [N] out of [Y]
Uncomment and fill in with your real numbers after testing.
-->

## 🔮 Future Enhancements

- Cloud deployment (Vercel + Render)
- AI-generated MCQs and quizzes from uploaded documents
- AI-generated study notes
- Support for additional document formats

---

## 👩‍💻 Author

**Dandu Aniha** – Computer Science and Engineering student

GitHub: [DanduAniha](https://github.com/DanduAniha)
