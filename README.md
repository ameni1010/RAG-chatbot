# 📄 Local RAG Chatbot with Ollama (Next.js)

This project is a **local Retrieval-Augmented Generation (RAG) backend** built with **Next.js App Router** and **Ollama**. It allows you to upload documents (PDF/TXT), store them as embeddings, and chat with an LLM that answers questions **grounded in your documents**.



## ✨ Features

* 📂 Upload **PDF** or **TXT** files
* ✂️ Automatic text cleaning & chunking
* 🧠 Local embeddings using **Ollama** (`nomic-embed-text`)
* 🔍 In-memory vector search (cosine similarity)
* 💬 RAG-based chat with **LLaMA 3.2**
* 📊 Basic performance metrics (search & generation time)

---

## 🧱 Architecture (High Level)

```
Client (UI / API Tester)
        |
        v
Next.js API Routes
  ├─ /api/upload
  │    ├─ PDF/TXT Parsing
  │    ├─ Text Cleaning & Chunking
  │    ├─ Embedding Generation (Ollama)
  │    └─ In-Memory Vector Store
  |
  └─ /api/chat
       ├─ Similarity Search
       ├─ Context Injection (RAG)
       └─ LLaMA Response (Ollama)
```

User
├─ Upload Document  → /api/upload
│    └─ Chunk → Embed → Vector Store
│
└─ Ask Question     → /api/chat
├─ Similarity Search
├─ Context Injection (RAG)
└─ Ollama (LLaMA)

````

---

## 🛠️ Tech Stack
- **Next.js (App Router)**
- **Ollama** (local LLM & embeddings)
- **LLaMA 3.2** (chat)
- **nomic-embed-text** (embeddings)
- **Node.js / ESM**

---

## 🎥 Demo

1. Start Ollama locally
2. Run the Next.js app
3. Upload a PDF or TXT file via `/api/upload`
4. Ask questions via `/api/chat`
5. The response is generated **based only on your uploaded documents**

---

## 🚀 Getting Started

### 1️⃣ Install Ollama
```bash
ollama serve
ollama pull llama3.2:1b
ollama pull nomic-embed-text
````

### 2️⃣ Install dependencies

```bash
npm install --legacy-peer-deps
```

### 3️⃣ Run the app

```bash
npm run dev
```

---

## 📡 API Endpoints

### Upload a document

```
POST /api/upload
Content-Type: multipart/form-data
file: PDF or TXT
```

### Chat with RAG

```
POST /api/chat
{
  "messages": [
    { "role": "user", "content": "Your question" }
  ]
}
```

---

## ⚠️ Notes

* Vector store is **in-memory** (resets on server restart)
* Designed for **local experimentation & research**
* Ideal base for GenAI + Security or private RAG systems

---

## 🔮 Future Improvements

* Persistent vector database (FAISS / Chroma)
* Multi-document citations
* Streaming responses
* UI frontend

---

## 👩‍💻 Author

Built by **Ameni** 