# 🧠 DocMind – AI-Powered PDF Document Assistant

**DocMind** is an AI-powered PDF document assistant built using the MERN stack, MongoDB Atlas Vector Search, and Google Gemini API.

It allows users to upload PDF documents, ask questions about their content, generate AI-powered summaries, compare documents, and manage conversations through an interactive web application.

DocMind uses **Retrieval-Augmented Generation (RAG)** to retrieve relevant information from uploaded documents and generate context-aware responses using a Large Language Model (LLM).

---

## 🚀 Features

### 📄 1. PDF Document Management
- Upload PDF documents.
- Extract text from uploaded PDFs.
- Automatically divide extracted content into smaller chunks.
- Store document information and extracted content in MongoDB.
- View all uploaded documents.
- Delete uploaded documents.

### 🤖 2. AI-Powered PDF Chat
- Ask natural-language questions about uploaded PDFs.
- Retrieve relevant information using semantic similarity search.
- Generate context-aware answers using Google Gemini.
- Display relevant source information.
- Continue previous conversations.
- Maintain individual chat histories.

### 🔎 3. Semantic Search with MongoDB Atlas Vector Search
- Convert document chunks into numerical vector embeddings.
- Generate embeddings for user queries.
- Store document embeddings in MongoDB.
- Use MongoDB Atlas Vector Search to retrieve semantically similar document chunks.
- Provide the most relevant document content to the Gemini LLM.

### 📝 4. AI PDF Summarization
- Generate AI-powered summaries from uploaded PDFs.
- View generated summaries.
- Download summaries as PDF files.

### ⚖️ 5. AI-Powered PDF Comparison
- Select two uploaded PDF documents.
- Analyze their content using Gemini.
- Generate a comparison report.
- Identify similarities and differences between documents.

### 🔐 6. User Authentication & Security
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected backend API routes.
- User-specific document access.
- User-specific conversation history.
- Logout functionality.

### 💬 7. Chat History Management
- View previous conversations.
- Continue existing conversations.
- Delete individual conversations.
- Maintain separate histories for different users.

---

## 🧠 System Architecture – Retrieval-Augmented Generation (RAG)

DocMind uses a RAG architecture with MongoDB Atlas Vector Search for semantic retrieval and Google Gemini for embedding generation and AI response generation.

### Step 1: Document Ingestion

1. User uploads a PDF document.
2. Backend extracts text using PDF processing.
3. Extracted text is divided into smaller chunks.
4. Gemini embedding functionality converts each chunk into a numerical vector.
5. Document chunks and their corresponding embeddings are stored in MongoDB.

### Step 2: Query Embedding

1. User asks a question about an uploaded document.
2. The question is converted into a numerical embedding using the embedding model.
3. This query embedding represents the semantic meaning of the user's question.

### Step 3: Vector Similarity Search

1. The query embedding is sent to MongoDB Atlas Vector Search.
2. Vector Search compares the query vector with stored document vectors.
3. The most semantically similar document chunks are retrieved.
4. Relevant text chunks are selected as context.

### Step 4: LLM Response Generation

1. Retrieved document context and the user's question are passed to the Gemini LLM.
2. Gemini processes the provided context.
3. A context-aware response is generated.
4. The answer and relevant source information are displayed to the user.

### Complete RAG Workflow

```text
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

### Technologies Behind RAG

| Component | Responsibility |
|---|---|
| PDF Processing | Extracts text from PDF documents |
| Chunking | Divides large text into smaller sections |
| Gemini Embeddings | Converts text into numerical vectors |
| MongoDB Atlas Vector Search | Performs semantic similarity retrieval |
| Gemini LLM | Generates context-aware answers |
| RAG | Connects retrieval with AI generation |

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Vector Search | MongoDB Atlas Vector Search |
| AI & LLM | Google Gemini API |
| Embeddings | Gemini Embedding Model |
| AI Architecture | Retrieval-Augmented Generation (RAG) |
| Authentication | JWT, bcrypt |
| PDF Processing | pdf-parse, PDFKit |
| API Testing | Postman |
| Version Control | Git, GitHub |

---

## ⚙️ Design Decisions

| Parameter | Configuration |
|---|---|
| Embedding Model | gemini-embedding-001 |
| Embedding Dimensions | 768 |
| Chunk Size | 1500 characters |
| Chunk Overlap | 150 characters |
| Vector Database | MongoDB Atlas |
| Vector Search | MongoDB Atlas Vector Search |
| Similarity Metric | Cosine Similarity |
| Top-K Retrieval | 5 chunks |
| LLM | Google Gemini |

### Why These Configurations?

- Chunk Size (1500 characters): Divides large PDF documents into manageable sections for embedding and retrieval.
- Chunk Overlap (150 characters): Maintains contextual continuity between consecutive chunks.
- Embedding Model (gemini-embedding-001): Converts document chunks and user queries into numerical vector representations.
- Embedding Dimensions (768):Uses 768-dimensional vectors for semantic representation.
- Cosine Similarity: Measures similarity between query and document embeddings based on vector direction.
- Top-K (5): Retrieves the five most relevant document chunks to provide context to the Gemini LLM.

### Hallucination Handling

DocMind uses a context-based prompting strategy to reduce unsupported AI responses.

If the answer is not available in the retrieved context, the AI is instructed to clearly respond:

"The information is not found in the uploaded document."

This helps keep responses grounded in the uploaded document content.


## 🏗️ Project Structure

```text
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
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js
- npm
- MongoDB Atlas account
- Google Gemini API key
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/DanduAniha/DocMind.git

cd DocMind
```

### 2. Backend Installation

```bash
cd backend

npm install
```

Create a `.env` file inside the backend directory.

Add the following environment variables:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

GEMINI_API_KEY=your_gemini_api_key

JWT_SECRET=your_secure_jwt_secret

JWT_EXPIRES_IN=1d
```

Replace the placeholder values with your actual credentials.

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Installation

Open another terminal:

```bash
cd frontend

npm install
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

---

## 🔗 API Endpoints

All protected endpoints require a valid JWT token.

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate user |

### Document APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/documents` | Upload a PDF |
| GET | `/api/documents` | Retrieve user documents |
| DELETE | `/api/documents/:documentId` | Delete a document |
| POST | `/api/documents/compare` | Compare two PDFs |
| POST | `/api/documents/:documentId/summary` | Generate PDF summary |
| POST | `/api/documents/:documentId/summary/download` | Download summary PDF |

### Chat APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chat` | Ask questions about a PDF |
| GET | `/api/chat/history` | Retrieve chat history |
| DELETE | `/api/chat/history/:conversationId` | Delete a conversation |

### Authorization Header

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 🔒 Security Implementation

- Passwords are hashed using bcrypt before database storage.
- JWT tokens authenticate users.
- Protected routes restrict unauthorized API access.
- Documents are associated with their respective users.
- Conversation history is isolated between users.
- API keys and environment variables are excluded from Git version control.

---

## 📸 Application Screenshots

Screenshots of the following application pages can be added here:


## 📸 Application Screenshots

### Login & Registration
![Login](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### AI PDF Chat
![Document Chat](screenshots/document-chat.png)

### My Documents
![My Documents](screenshots/my-documents.png)

### AI Summary
![AI Summary](screenshots/ai-summary.png)

### PDF Comparison
![PDF Comparison](screenshots/pdf-comparison.png)

### Chat History
![Chat History](screenshots/chat-history.png)


---

## 🔮 Future Enhancements

- AI-generated MCQs from uploaded documents.
- Interactive document-based quizzes.
- AI-generated study notes.
- Support for additional document formats.
- Cloud deployment and scalability improvements.

---

## 👩‍💻 Author

Dandu Aniha

Computer Science and Engineering Student

GitHub: https://github.com/DanduAniha

---

## ⭐ Project Highlights

- Full-stack MERN application.
- Retrieval-Augmented Generation (RAG).
- Semantic retrieval using MongoDB Atlas Vector Search.
- Gemini-based embeddings and LLM integration.
- Secure JWT authentication.
- Multi-user document and conversation management.
- AI-powered PDF summarization and comparison.

DocMind – Making Document Understanding Smarter with AI.
