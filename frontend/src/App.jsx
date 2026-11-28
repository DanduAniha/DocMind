import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api";

function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem("docmindUser") || "null");
  } catch {
    return null;
  }
}

function App() {
  // =====================================
  // AUTHENTICATION STATES
  // =====================================

  const [token, setToken] = useState(
    () => localStorage.getItem("docmindToken") || ""
  );
  const [user, setUser] = useState(getSavedUser);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");

  // =====================================
  // EXISTING APP STATES
  // =====================================

  const [file, setFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);

  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadedDocument, setUploadedDocument] = useState(null);

  const [thinking, setThinking] = useState(false);

  const [documents, setDocuments] = useState([]);
  const [loadingDocuments, setLoadingDocuments] = useState(false);

  const [conversations, setConversations] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [currentPage, setCurrentPage] = useState("dashboard");
  const [conversationId, setConversationId] = useState(null);

  const [deletingDocumentId, setDeletingDocumentId] = useState(null);

  const [summaries, setSummaries] = useState({});
  const [generatingSummaryId, setGeneratingSummaryId] = useState(null);
  const [downloadingSummaryId, setDownloadingSummaryId] = useState(null);

  const [documentAId, setDocumentAId] = useState("");
  const [documentBId, setDocumentBId] = useState("");
  const [comparisonReport, setComparisonReport] = useState("");
  const [comparisonDocuments, setComparisonDocuments] = useState(null);
  const [comparing, setComparing] = useState(false);
  const [comparisonError, setComparisonError] = useState("");

  // =====================================
  // AUTH HEADERS
  // =====================================

  const getAuthHeaders = (extraHeaders = {}, authToken = token) => ({
    ...extraHeaders,
    Authorization: `Bearer ${authToken}`
  });

  // =====================================
  // LOGIN / REGISTER
  // =====================================

  const handleAuthInput = (e) => {
    const { name, value } = e.target;

    setAuthForm((prev) => ({
      ...prev,
      [name]: value
    }));

    setAuthError("");
    setAuthSuccess("");
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();

    setAuthError("");
    setAuthSuccess("");

    if (!authForm.email.trim() || !authForm.password) {
      setAuthError("Please enter your email and password.");
      return;
    }

    if (authMode === "register") {
      if (!authForm.name.trim()) {
        setAuthError("Please enter your name.");
        return;
      }

      if (authForm.password.length < 6) {
        setAuthError("Password must contain at least 6 characters.");
        return;
      }

      if (authForm.password !== authForm.confirmPassword) {
        setAuthError("Passwords do not match.");
        return;
      }
    }

    try {
      setAuthLoading(true);

      const endpoint =
        authMode === "login" ? "/auth/login" : "/auth/register";

      const requestBody =
        authMode === "login"
          ? {
              email: authForm.email.trim(),
              password: authForm.password
            }
          : {
              name: authForm.name.trim(),
              email: authForm.email.trim(),
              password: authForm.password,
              confirmPassword: authForm.confirmPassword
            };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed.");
      }

      if (!data.token) {
        throw new Error("Authentication token was not received.");
      }

      localStorage.setItem("docmindToken", data.token);
      localStorage.setItem("docmindUser", JSON.stringify(data.user));

      setUser(data.user);
      setToken(data.token);
      setCurrentPage("dashboard");
      window.location.hash = "dashboard";

      setAuthForm({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
      });
    } catch (error) {
      console.error("Authentication Error:", error);
      setAuthError(error.message || "Something went wrong.");
    } finally {
      setAuthLoading(false);
    }
  };

  const switchAuthMode = (mode) => {
    setAuthMode(mode);
    setAuthError("");
    setAuthSuccess("");
    setAuthForm({
      name: "",
      email: "",
      password: "",
      confirmPassword: ""
    });
  };

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = () => {
    localStorage.removeItem("docmindToken");
    localStorage.removeItem("docmindUser");

    setToken("");
    setUser(null);

    setFile(null);
    setQuestion("");
    setMessages([]);
    setUploadedDocument(null);
    setUploadMessage("");
    setDocuments([]);
    setConversations([]);
    setConversationId(null);

    setSummaries({});
    setDocumentAId("");
    setDocumentBId("");
    setComparisonReport("");
    setComparisonDocuments(null);
    setComparisonError("");

    setCurrentPage("dashboard");
    setAuthMode("login");
    setAuthError("");
    setAuthSuccess("");
    window.location.hash = "";
  };

  // =====================================
  // FETCH DOCUMENTS
  // =====================================

  const fetchDocuments = async (authToken = token) => {
    if (!authToken) return;

    try {
      setLoadingDocuments(true);

      const response = await fetch(`${API_URL}/documents`, {
        headers: getAuthHeaders({}, authToken)
      });

      const data = await response.json();

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch documents");
      }

      setDocuments(data.documents || []);
    } catch (error) {
      console.error("Fetch Documents Error:", error);
    } finally {
      setLoadingDocuments(false);
    }
  };

  // =====================================
  // FETCH CHAT HISTORY
  // =====================================

  const fetchChatHistory = async (authToken = token) => {
    if (!authToken) return;

    try {
      setLoadingHistory(true);

      const response = await fetch(`${API_URL}/chat/history`, {
        headers: getAuthHeaders({}, authToken)
      });

      const data = await response.json();

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch chat history");
      }

      setConversations(data.conversations || []);
    } catch (error) {
      console.error("Fetch Chat History Error:", error);
    } finally {
      setLoadingHistory(false);
    }
  };

  // =====================================
  // LOAD USER DATA AFTER LOGIN
  // =====================================

  useEffect(() => {
    if (token) {
      fetchDocuments(token);
      fetchChatHistory(token);
    } else {
      setDocuments([]);
      setConversations([]);
    }
    // Fetch only when authentication token changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // =====================================
  // PDF SELECTION
  // =====================================

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];

    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile);
      setUploadMessage("");
      setUploadedDocument(null);
      setMessages([]);
      setQuestion("");
      setConversationId(null);
    } else if (selectedFile) {
      alert("Please upload a PDF file only.");
      e.target.value = "";
    }
  };

  // =====================================
  // UPLOAD PDF
  // =====================================

  const handleUpload = async () => {
    if (!file) {
      setUploadMessage("Please select a PDF first.");
      return;
    }

    try {
      setUploading(true);
      setUploadMessage("");

      const formData = new FormData();
      formData.append("pdf", file);

      const response = await fetch(`${API_URL}/documents`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "PDF upload failed");
      }

      setUploadedDocument(data.document);
      setUploadMessage("PDF uploaded successfully!");
      setConversationId(null);
      setMessages([]);

      await fetchDocuments();
    } catch (error) {
      console.error("Upload Error:", error);
      setUploadMessage(error.message || "Something went wrong!");
    } finally {
      setUploading(false);
    }
  };

  // =====================================
  // REMOVE SELECTED FILE
  // =====================================

  const handleRemoveFile = () => {
    setFile(null);
    setUploadedDocument(null);
    setUploadMessage("");
    setMessages([]);
    setQuestion("");
    setConversationId(null);
  };

  // =====================================
  // DELETE DOCUMENT
  // =====================================

  const handleDeleteDocument = async (document) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${document.originalName}"?\n\nThis will also delete its related chat history.`
    );

    if (!confirmDelete) return;

    try {
      setDeletingDocumentId(document._id);

      const response = await fetch(
        `${API_URL}/documents/${document._id}`,
        {
          method: "DELETE",
          headers: getAuthHeaders()
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete document");
      }

      setDocuments((prev) =>
        prev.filter((item) => item._id !== document._id)
      );

      setSummaries((prev) => {
        const updated = { ...prev };
        delete updated[document._id];
        return updated;
      });

      if (documentAId === document._id) setDocumentAId("");
      if (documentBId === document._id) setDocumentBId("");

      if (
        comparisonDocuments?.documentA?.id === document._id ||
        comparisonDocuments?.documentB?.id === document._id
      ) {
        setComparisonReport("");
        setComparisonDocuments(null);
      }

      if (uploadedDocument?._id === document._id) {
        setUploadedDocument(null);
        setMessages([]);
        setQuestion("");
        setConversationId(null);
        setFile(null);
        setUploadMessage("");
      }

      await fetchChatHistory();
      await fetchDocuments();

      alert("Document deleted successfully!");
    } catch (error) {
      console.error("Delete Document Error:", error);
      alert(error.message || "Something went wrong while deleting.");
    } finally {
      setDeletingDocumentId(null);
    }
  };

  // =====================================
  // GENERATE PDF SUMMARY
  // =====================================

  const handleGenerateSummary = async (document) => {
    try {
      setGeneratingSummaryId(document._id);

      const response = await fetch(
        `${API_URL}/documents/${document._id}/summary`,
        {
          method: "POST",
          headers: getAuthHeaders()
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to generate PDF summary");
      }

      setSummaries((prev) => ({
        ...prev,
        [document._id]: data.summary
      }));
    } catch (error) {
      console.error("Generate Summary Error:", error);
      alert(error.message || "Something went wrong while generating summary.");
    } finally {
      setGeneratingSummaryId(null);
    }
  };

  // =====================================
  // DOWNLOAD SUMMARY AS PDF
  // =====================================

  const handleDownloadSummary = async (document) => {
    const summary = summaries[document._id];

    if (!summary) {
      alert("Please generate the summary first.");
      return;
    }

    try {
      setDownloadingSummaryId(document._id);

      const response = await fetch(
        `${API_URL}/documents/${document._id}/summary/download`,
        {
          method: "POST",
          headers: getAuthHeaders({
            "Content-Type": "application/json"
          }),
          body: JSON.stringify({ summary })
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to download summary PDF");
      }

      const pdfBlob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(pdfBlob);
      const link = window.document.createElement("a");

      const safeName = document.originalName
        .replace(/\.pdf$/i, "")
        .replace(/[^a-zA-Z0-9_-]/g, "_");

      link.href = downloadUrl;
      link.download = `${safeName}_Summary.pdf`;

      window.document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Download Summary Error:", error);
      alert(error.message || "Something went wrong while downloading summary.");
    } finally {
      setDownloadingSummaryId(null);
    }
  };

  // =====================================
  // COMPARE TWO DOCUMENTS
  // =====================================

  const handleCompareDocuments = async (e) => {
    e.preventDefault();

    if (!documentAId || !documentBId) {
      setComparisonError("Please select both documents.");
      return;
    }

    if (documentAId === documentBId) {
      setComparisonError("Please select two different documents.");
      return;
    }

    try {
      setComparing(true);
      setComparisonError("");
      setComparisonReport("");
      setComparisonDocuments(null);

      const response = await fetch(`${API_URL}/documents/compare`, {
        method: "POST",
        headers: getAuthHeaders({
          "Content-Type": "application/json"
        }),
        body: JSON.stringify({
          documentAId,
          documentBId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to compare documents.");
      }

      setComparisonReport(data.comparison);
      setComparisonDocuments(data.documents);
    } catch (error) {
      console.error("Document Comparison Error:", error);
      setComparisonError(
        error.message || "Something went wrong during comparison."
      );
    } finally {
      setComparing(false);
    }
  };

  // =====================================
  // SELECT EXISTING DOCUMENT
  // =====================================

  const handleSelectDocument = (document) => {
    setUploadedDocument(document);
    setFile(null);
    setMessages([]);
    setQuestion("");
    setUploadMessage("");
    setConversationId(null);

    setCurrentPage("dashboard");
    window.location.hash = "dashboard";
  };

  // =====================================
  // OPEN OLD CONVERSATION
  // =====================================

  const handleOpenConversation = (conversation) => {
    const selectedDocument = documents.find(
      (document) => document._id === conversation.documentId
    );

    setUploadedDocument(
      selectedDocument || {
        _id: conversation.documentId,
        originalName: conversation.documentName
      }
    );

    setConversationId(conversation._id);

    setMessages(
      (conversation.messages || []).map((message) => ({
        role: message.role,
        text: message.text,
        sources: message.sources || []
      }))
    );

    setQuestion("");
    setFile(null);
    setUploadMessage("");

    setCurrentPage("dashboard");
    window.location.hash = "dashboard";
  };

  // =====================================
  // CHAT WITH DOCUMENT
  // =====================================

  const handleSend = async (e) => {
    e.preventDefault();

    const userQuestion = question.trim();

    if (!userQuestion || !uploadedDocument || thinking) return;

    try {
      setMessages((prev) => [
        ...prev,
        { role: "user", text: userQuestion }
      ]);

      setQuestion("");
      setThinking(true);

      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: getAuthHeaders({
          "Content-Type": "application/json"
        }),
        body: JSON.stringify({
          question: userQuestion,
          documentId: uploadedDocument._id,
          conversationId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to get AI response");
      }

      if (data.conversationId) {
        setConversationId(data.conversationId);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.answer,
          sources: data.sources || []
        }
      ]);

      await fetchChatHistory();
    } catch (error) {
      console.error("Chat Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: error.message || "Something went wrong!"
        }
      ]);
    } finally {
      setThinking(false);
    }
  };

  // =====================================
  // SUGGESTED PROMPTS
  // =====================================

  const handlePrompt = (prompt) => {
    setQuestion(prompt);
  };

  // =====================================
  // FORMAT FILE SIZE / DATE
  // =====================================

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 KB";

    if (bytes >= 1024 * 1024) {
      return (bytes / (1024 * 1024)).toFixed(2) + " MB";
    }

    return (bytes / 1024).toFixed(2) + " KB";
  };

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleString();
  };

  // =====================================
  // NAVIGATION
  // =====================================

  const navigateTo = (page) => {
    setCurrentPage(page);
    window.location.hash = page;

    if (page === "history") fetchChatHistory();
    if (page === "documents" || page === "compare") fetchDocuments();
  };

  // =====================================
  // LOGIN / REGISTER PAGE
  // =====================================

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-background-shape auth-shape-one"></div>
        <div className="auth-background-shape auth-shape-two"></div>

        <div className="auth-card">
          <div className="auth-logo">
            <span className="auth-logo-icon">✦</span>
            <span>DocMind</span>
          </div>

          <div className="auth-heading">
            <h1>
              {authMode === "login"
                ? "Welcome back!"
                : "Create your account"}
            </h1>
            <p>
              {authMode === "login"
                ? "Sign in to continue to your document workspace."
                : "Join DocMind and start exploring your PDFs with AI."}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleAuthSubmit}>
            {authMode === "register" && (
              <div className="auth-field">
                <label htmlFor="auth-name">Full name</label>
                <input
                  id="auth-name"
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={authForm.name}
                  onChange={handleAuthInput}
                  autoComplete="name"
                  required
                />
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="auth-email">Email address</label>
              <input
                id="auth-email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={authForm.email}
                onChange={handleAuthInput}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                name="password"
                placeholder="Enter your password"
                value={authForm.password}
                onChange={handleAuthInput}
                autoComplete={
                  authMode === "login" ? "current-password" : "new-password"
                }
                required
              />
            </div>

            {authMode === "register" && (
              <div className="auth-field">
                <label htmlFor="auth-confirm-password">
                  Confirm password
                </label>
                <input
                  id="auth-confirm-password"
                  type="password"
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={authForm.confirmPassword}
                  onChange={handleAuthInput}
                  autoComplete="new-password"
                  required
                />
              </div>
            )}

            {authError && (
              <div className="auth-message auth-error">
                {authError}
              </div>
            )}

            {authSuccess && (
              <div className="auth-message auth-success">
                {authSuccess}
              </div>
            )}

            <button
              className="auth-submit-button"
              type="submit"
              disabled={authLoading}
            >
              {authLoading
                ? "Please wait..."
                : authMode === "login"
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>

          <div className="auth-switch">
            {authMode === "login" ? (
              <>
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchAuthMode("register")}
                >
                  Create account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchAuthMode("login")}
                >
                  Sign in
                </button>
              </>
            )}
          </div>

          <p className="auth-footer">
            Secure access to your personal document workspace
          </p>
        </div>
      </div>
    );
  }

  // =====================================
  // MAIN WORKSPACE
  // =====================================

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h2 className="logo">
          <span className="logo-icon">✦</span>
          DocMind
        </h2>

        <p className="menu-heading">WORKSPACE</p>

        <nav>
          <button
            className={`nav-item ${currentPage === "dashboard" ? "active" : ""}`}
            onClick={() => navigateTo("dashboard")}
          >
            <span>◫</span> Dashboard
          </button>

          <button
            className={`nav-item ${currentPage === "documents" ? "active" : ""}`}
            onClick={() => navigateTo("documents")}
          >
            <span>▤</span> My Documents
          </button>

          <button
            className={`nav-item ${currentPage === "history" ? "active" : ""}`}
            onClick={() => navigateTo("history")}
          >
            <span>◷</span> Chat History
          </button>

          <button
            className={`nav-item ${currentPage === "compare" ? "active" : ""}`}
            onClick={() => navigateTo("compare")}
          >
            <span>⇄</span> Compare PDFs
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="user-profile">
            <div className="avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="user-profile-info">
              <h4>{user?.name || "My Account"}</h4>
              <p>{user?.email || "Logged in"}</p>
            </div>
          </div>

          <button
            className="logout-button"
            type="button"
            onClick={handleLogout}
          >
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h3>Document Assistant</h3>
            <p>Chat with your documents using AI</p>
          </div>

          <div className="status">
            <span className="status-dot"></span>
            Workspace
          </div>
        </header>

        {/* DASHBOARD */}

        {currentPage === "dashboard" && (
          <section className="workspace">
            <div className="welcome-section">
              <span className="welcome-icon">✦</span>
              <h1>What would you like to learn today?</h1>
              <p>
                Upload your PDF and ask questions.
                DocMind will help you understand your documents.
              </p>
            </div>

            <section className="upload-card">
              <div className="upload-icon">↑</div>
              <h3>Upload your document</h3>
              <p>Select a PDF file to start exploring its contents.</p>

              <label className="upload-button">
                Choose PDF
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  hidden
                />
              </label>

              <p className="file-info">PDF files only · Max 10 MB</p>

              {file && (
                <div className="selected-file">
                  <span>📄 {file.name}</span>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    disabled={uploading || thinking}
                  >
                    Remove
                  </button>
                </div>
              )}

              {file && (
                <button
                  className="upload-submit"
                  type="button"
                  onClick={handleUpload}
                  disabled={uploading || !!uploadedDocument}
                >
                  {uploading
                    ? "Processing PDF..."
                    : uploadedDocument
                      ? "Uploaded ✓"
                      : "Upload PDF"}
                </button>
              )}

              {uploadMessage && (
                <p
                  className={`upload-status ${
                    uploadedDocument ? "success" : "error"
                  }`}
                >
                  {uploadMessage}
                </p>
              )}
            </section>

            <section className="chat-card">
              <div className="chat-header">
                <div>
                  <h3>Ask DocMind</h3>
                  <p>
                    {uploadedDocument
                      ? uploadedDocument.originalName
                      : "Upload or select a document to begin"}
                  </p>
                </div>
                <span className="ai-label">✦ AI ASSISTANT</span>
              </div>

              <div className="chat-body">
                {messages.length === 0 ? (
                  <div className="empty-chat">
                    <div className="chat-icon">✧</div>
                    <h3>Start a conversation</h3>
                    <p>
                      Ask questions, summarize content,
                      or understand complex topics.
                    </p>

                    <div className="prompt-list">
                      {[
                        "Summarize this document",
                        "Explain the key concepts",
                        "Generate important questions"
                      ].map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => handlePrompt(prompt)}
                          disabled={!uploadedDocument || thinking}
                        >
                          {prompt} →
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="messages">
                    {messages.map((message, index) => (
                      <div
                        key={index}
                        className={`message ${message.role}`}
                      >
                        <strong>
                          {message.role === "user" ? "You" : "DocMind"}
                        </strong>

                        <p>{message.text}</p>

                        {message.role === "assistant" &&
                          message.sources?.length > 0 && (
                            <div className="sources">
                              <strong>Sources:</strong>
                              {message.sources.map((source, i) => (
                                <p key={i}>
                                  📄 {source.documentName}
                                  {" — Chunk "}
                                  {source.chunkIndex}
                                </p>
                              ))}
                            </div>
                          )}
                      </div>
                    ))}

                    {thinking && (
                      <div className="message assistant">
                        <strong>DocMind</strong>
                        <p>Thinking... Generating your answer ⏳</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <form className="chat-input" onSubmit={handleSend}>
                <input
                  type="text"
                  placeholder={
                    uploadedDocument
                      ? "Ask something about your PDF..."
                      : "Upload or select a PDF to start asking questions"
                  }
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  disabled={!uploadedDocument || thinking}
                />

                <button
                  type="submit"
                  disabled={!uploadedDocument || !question.trim() || thinking}
                >
                  {thinking ? "..." : "↑"}
                </button>
              </form>
            </section>
          </section>
        )}

        {/* MY DOCUMENTS */}

        {currentPage === "documents" && (
          <section className="workspace documents-workspace">
            <div className="welcome-section">
              <span className="welcome-icon">▤</span>
              <h1>My Documents</h1>
              <p>View and manage your uploaded PDF documents.</p>
            </div>

            <section className="chat-card">
              <div className="chat-header">
                <div>
                  <h3>Uploaded Documents</h3>
                  <p>{documents.length} documents available</p>
                </div>

                <button
                  className="refresh-button"
                  type="button"
                  onClick={fetchDocuments}
                  disabled={loadingDocuments}
                >
                  {loadingDocuments ? "Refreshing..." : "↻ Refresh"}
                </button>
              </div>

              <div className="chat-body documents-body">
                {loadingDocuments ? (
                  <div className="empty-chat">
                    <h3>Loading documents...</h3>
                  </div>
                ) : documents.length === 0 ? (
                  <div className="empty-chat">
                    <div className="chat-icon">📄</div>
                    <h3>No documents uploaded yet</h3>
                    <p>Upload your first PDF to start using DocMind.</p>
                    <button
                      type="button"
                      onClick={() => navigateTo("dashboard")}
                    >
                      Go to Dashboard
                    </button>
                  </div>
                ) : (
                  <div className="documents-grid">
                    {documents.map((document) => (
                      <div className="document-item" key={document._id}>
                        <div className="document-top">
                          <div className="pdf-icon">PDF</div>
                          <span className="document-badge">Uploaded</span>
                        </div>

                        <h3 title={document.originalName}>
                          {document.originalName}
                        </h3>

                        <div className="document-details">
                          <span>📦 {formatFileSize(document.fileSize)}</span>
                          <span>
                            📅 {new Date(document.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <button
                          className="document-action"
                          type="button"
                          onClick={() => handleSelectDocument(document)}
                        >
                          Open Document <span>→</span>
                        </button>

                        <button
                          className="summary-generate-button"
                          type="button"
                          onClick={() => handleGenerateSummary(document)}
                          disabled={generatingSummaryId === document._id}
                        >
                          {generatingSummaryId === document._id
                            ? "Generating Summary..."
                            : summaries[document._id]
                              ? "Regenerate Summary"
                              : "Generate Summary"}
                        </button>

                        {summaries[document._id] && (
                          <div className="document-summary-panel">
                            <div className="document-summary-heading">
                              <h4>AI Summary</h4>
                              <span>Generated</span>
                            </div>

                            <div className="document-summary-content">
                              {summaries[document._id]}
                            </div>

                            <button
                              className="summary-download-button"
                              type="button"
                              onClick={() => handleDownloadSummary(document)}
                              disabled={downloadingSummaryId === document._id}
                            >
                              {downloadingSummaryId === document._id
                                ? "Preparing PDF..."
                                : "↓ Download Summary PDF"}
                            </button>
                          </div>
                        )}

                        <button
                          className="document-delete-button"
                          type="button"
                          onClick={() => handleDeleteDocument(document)}
                          disabled={deletingDocumentId === document._id}
                        >
                          {deletingDocumentId === document._id
                            ? "Deleting..."
                            : "🗑 Delete Document"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </section>
        )}

        {/* CHAT HISTORY */}

        {currentPage === "history" && (
          <section className="workspace history-workspace">
            <div className="history-welcome">
              <div>
                <span className="history-eyebrow">YOUR ACTIVITY</span>
                <h1>Chat History</h1>
                <p>
                  Revisit your conversations and continue learning
                  right where you left off.
                </p>
              </div>
              <div className="history-welcome-icon">◷</div>
            </div>

            <div className="history-stats">
              <div className="history-stat-card">
                <span className="history-stat-icon">◷</span>
                <div>
                  <h2>{conversations.length}</h2>
                  <p>Total Conversations</p>
                </div>
              </div>

              <div className="history-stat-card">
                <span className="history-stat-icon">▤</span>
                <div>
                  <h2>
                    {new Set(
                      conversations.map((item) => item.documentId)
                    ).size}
                  </h2>
                  <p>Documents Discussed</p>
                </div>
              </div>

              <div className="history-stat-card">
                <span className="history-stat-icon">✦</span>
                <div>
                  <h2>
                    {conversations.reduce(
                      (total, item) => total + (item.messages?.length || 0),
                      0
                    )}
                  </h2>
                  <p>Total Messages</p>
                </div>
              </div>
            </div>

            <section className="history-main-card">
              <div className="history-main-header">
                <div>
                  <h2>Your Conversations</h2>
                  <p>All your previous PDF discussions in one place.</p>
                </div>

                <button
                  className="history-refresh"
                  type="button"
                  onClick={fetchChatHistory}
                  disabled={loadingHistory}
                >
                  {loadingHistory ? "Loading..." : "↻ Refresh"}
                </button>
              </div>

              {loadingHistory ? (
                <div className="history-empty">
                  <div className="history-empty-icon">◷</div>
                  <h3>Loading your conversations</h3>
                  <p>Please wait while we fetch your chat history.</p>
                </div>
              ) : conversations.length === 0 ? (
                <div className="history-empty">
                  <div className="history-empty-icon">✧</div>
                  <h3>No conversations yet</h3>
                  <p>
                    Your PDF conversations will appear here.
                    Start chatting with a document to build your history.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateTo("dashboard")}
                  >
                    Start a Conversation →
                  </button>
                </div>
              ) : (
                <div className="history-list">
                  {conversations.map((conversation) => {
                    const firstUserMessage = conversation.messages?.find(
                      (message) => message.role === "user"
                    );

                    const lastMessage =
                      conversation.messages?.[
                        conversation.messages.length - 1
                      ];

                    return (
                      <div className="history-item" key={conversation._id}>
                        <div className="history-card-top">
                          <div className="history-pdf-icon">PDF</div>

                          <div className="history-card-info">
                            <h3 title={conversation.documentName}>
                              {conversation.documentName}
                            </h3>
                            <span className="history-date">
                              ◷ {formatDate(conversation.updatedAt)}
                            </span>
                          </div>

                          <span className="history-saved-badge">Saved</span>
                        </div>

                        <div className="history-question">
                          <span>YOUR QUESTION</span>
                          <p>
                            {firstUserMessage?.text || "Previous conversation"}
                          </p>
                        </div>

                        <div className="history-card-footer">
                          <span className="history-message-count">
                            ☰ {conversation.messages?.length || 0} messages
                          </span>

                          <button
                            type="button"
                            className="history-open-button"
                            onClick={() => handleOpenConversation(conversation)}
                          >
                            Continue Chat <span>→</span>
                          </button>
                        </div>

                        {lastMessage && (
                          <div className="history-last-message">
                            Latest activity: {lastMessage.text}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </section>
        )}

        {/* DOCUMENT COMPARISON */}

        {currentPage === "compare" && (
          <section className="workspace comparison-workspace">
            <div className="comparison-welcome">
              <div className="comparison-welcome-icon">⇄</div>
              <span className="comparison-eyebrow">
                SMART DOCUMENT ANALYSIS
              </span>
              <h1>Compare Your PDFs</h1>
              <p>
                Compare two documents using AI. Discover common topics,
                important differences and missing information.
              </p>
            </div>

            <section className="comparison-selection-card">
              <div className="comparison-card-heading">
                <div className="comparison-heading-icon">✦</div>
                <div>
                  <h2>Select Documents</h2>
                  <p>Choose two uploaded PDFs to start comparison.</p>
                </div>
              </div>

              <form onSubmit={handleCompareDocuments}>
                <div className="comparison-select-grid">
                  <div className="comparison-select-box">
                    <div className="comparison-document-label">
                      <span className="comparison-letter">A</span>
                      <div>
                        <h3>First Document</h3>
                        <p>Original document</p>
                      </div>
                    </div>

                    <select
                      value={documentAId}
                      onChange={(e) => {
                        setDocumentAId(e.target.value);
                        setComparisonReport("");
                        setComparisonError("");
                      }}
                      disabled={comparing}
                    >
                      <option value="">Select first PDF</option>
                      {documents.map((document) => (
                        <option key={document._id} value={document._id}>
                          {document.originalName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="comparison-vs">VS</div>

                  <div className="comparison-select-box">
                    <div className="comparison-document-label">
                      <span className="comparison-letter second">B</span>
                      <div>
                        <h3>Second Document</h3>
                        <p>Document to compare</p>
                      </div>
                    </div>

                    <select
                      value={documentBId}
                      onChange={(e) => {
                        setDocumentBId(e.target.value);
                        setComparisonReport("");
                        setComparisonError("");
                      }}
                      disabled={comparing}
                    >
                      <option value="">Select second PDF</option>
                      {documents.map((document) => (
                        <option key={document._id} value={document._id}>
                          {document.originalName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {documents.length < 2 && (
                  <div className="comparison-notice">
                    <span>ⓘ</span>
                    Upload at least two PDF documents to compare them.
                    <button
                      type="button"
                      onClick={() => navigateTo("dashboard")}
                    >
                      Upload PDF →
                    </button>
                  </div>
                )}

                {comparisonError && (
                  <div className="comparison-error">
                    ⚠ {comparisonError}
                  </div>
                )}

                <button
                  className="comparison-submit-button"
                  type="submit"
                  disabled={
                    comparing ||
                    documents.length < 2 ||
                    !documentAId ||
                    !documentBId
                  }
                >
                  {comparing ? (
                    <>
                      <span className="comparison-spinner"></span>
                      Comparing Documents...
                    </>
                  ) : (
                    <>
                      <span>⇄</span>
                      Compare Documents
                    </>
                  )}
                </button>
              </form>
            </section>

            {comparing && (
              <section className="comparison-loading-card">
                <div className="comparison-loading-animation">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>

                <h3>Analyzing Your Documents</h3>
                <p>
                  DocMind AI is identifying common topics,
                  differences and unique information.
                </p>

                <div className="comparison-loading-track">
                  <div></div>
                </div>

                <span className="comparison-loading-note">
                  This may take a little time depending on PDF size.
                  Please don't refresh the page.
                </span>
              </section>
            )}

            {comparisonReport && !comparing && (
              <section className="comparison-result-card">
                <div className="comparison-result-header">
                  <div>
                    <span className="comparison-result-eyebrow">
                      AI ANALYSIS COMPLETED
                    </span>
                    <h2>Comparison Report</h2>
                    <p>
                      Your two documents have been successfully compared.
                    </p>
                  </div>
                  <div className="comparison-success-icon">✓</div>
                </div>

                <div className="comparison-result-documents">
                  <div className="comparison-result-document">
                    <span className="comparison-result-letter">A</span>
                    <div>
                      <span>DOCUMENT A</span>
                      <h4>{comparisonDocuments?.documentA?.name}</h4>
                    </div>
                  </div>

                  <div className="comparison-result-divider">⇄</div>

                  <div className="comparison-result-document">
                    <span className="comparison-result-letter second">B</span>
                    <div>
                      <span>DOCUMENT B</span>
                      <h4>{comparisonDocuments?.documentB?.name}</h4>
                    </div>
                  </div>
                </div>

                <div className="comparison-report-content">
                  <div className="comparison-report-title">
                    <span>✦</span>
                    AI Generated Analysis
                  </div>
                  <pre>{comparisonReport}</pre>
                </div>

                <div className="comparison-result-footer">
                  <span>✓ Comparison generated successfully</span>
                  <button
                    type="button"
                    onClick={() => {
                      setComparisonReport("");
                      setComparisonDocuments(null);
                      setComparisonError("");
                    }}
                  >
                    New Comparison ↻
                  </button>
                </div>
              </section>
            )}
          </section>
        )}

        <footer>
          DocMind © 2026 | Your intelligent document assistant
        </footer>
      </main>
    </div>
  );
}

export default App;