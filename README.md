# NotebookLM Clone - Demo (React + Node)

This project is a minimal, interview-friendly implementation of a NotebookLM-like app.
It uses:
- React (Vite) frontend
- Node.js + Express backend
- Local in-memory vector store (no external AI provider)
- Demo "fake" answers based on retrieval from the uploaded PDF

## Local run (quick)
1. Start backend:
   ```
   cd backend
   npm install
   node server.js
   ```
2. Start frontend:
   ```
   cd frontend
   npm install
   npm run dev
   ```
3. Open the frontend URL (usually http://localhost:5173). Upload a PDF and chat.

## Notes
- This demo does not call OpenAI or other LLMs. It synthesizes answers locally from retrieved text chunks.
- The backend stores uploaded PDFs in `backend/uploads/` (multer default). For production, change storage.