# NotebookLM Clone - Backend (Demo)

## Description
Simple Node.js + Express backend for the NotebookLM clone demo.
- Accepts PDF uploads (`/upload`)
- Builds a very simple in-memory "vector store" using term-frequency vectors
- Answers queries by retrieving top chunks and returning a fake LLM-like response

This demo does **not** call any external AI API and returns locally generated answers for interview/demo purposes.

## Install & Run
```bash
cd backend
npm install
node server.js
```

The server runs on port 5178 by default.