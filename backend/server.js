/**
 * Minimal backend for NotebookLM Clone (demo)
 * - /upload : accepts PDF upload (multipart/form-data), extracts text using pdf-parse,
 *             splits into page-like chunks, builds a simple in-memory vector store.
 * - /ask    : accepts { query } and returns a "fake" LLM response assembled from retrieved chunks + citations
 *
 * This demo uses a simple bag-of-words TF vector similarity (cosine) for retrieval.
 * No external AI or API key is required.
 */

const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const upload = multer({ dest: 'uploads/' });
const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '5mb' }));

// In-memory store: { id: { filename, chunks: [ {id, page, text, vector} ] } }
const STORE = {};

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function termFreq(tokens) {
  const tf = {};
  tokens.forEach(t => tf[t] = (tf[t] || 0) + 1);
  return tf;
}

function cosineSim(vecA, vecB) {
  let dot = 0, normA = 0, normB = 0;
  for (const k in vecA) {
    const a = vecA[k];
    const b = vecB[k] || 0;
    dot += a * b;
    normA += a * a;
  }
  for (const k in vecB) normB += vecB[k] * vecB[k];
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Build a combined vocabulary vector for a piece of text
function buildVector(text) {
  const tokens = tokenize(text);
  return termFreq(tokens);
}

// Simple function to split text into page-like chunks.
// pdf-parse doesn't always give page separation; we create approximate pages by chunk size.
function splitToChunks(fullText, approxWordsPerChunk = 250) {
  const tokens = tokenize(fullText);
  const chunks = [];
  let i = 0, page = 1;
  while (i < tokens.length) {
    const slice = tokens.slice(i, i + approxWordsPerChunk);
    chunks.push({
      id: `${page}-${i}`,
      page: page,
      text: slice.join(' ')
    });
    i += approxWordsPerChunk;
    page += 1;
  }
  // If no tokens (empty PDF), add fallback chunk
  if (chunks.length === 0) chunks.push({ id: '1-0', page: 1, text: '(no extractable text)' });
  return chunks;
}

app.post('/upload', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdfParse(dataBuffer);
    const text = pdfData.text || '';
    const id = req.file.filename;
    const chunksRaw = splitToChunks(text, 300); // ~300 words per chunk
    const chunks = chunksRaw.map(c => ({ ...c, vector: buildVector(c.text) }));
    STORE[id] = {
      filename: req.file.originalname,
      path: req.file.path,
      chunks
    };
    return res.json({ id, filename: req.file.originalname, chunksCount: chunks.length });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to parse PDF' });
  }
});

app.post('/ask', (req, res) => {
  /**
   * Expected body:
   * { id: "<upload_id>", query: "..." }
   */
  try {
    const { id, query } = req.body;
    if (!id || !STORE[id]) return res.status(400).json({ error: 'Invalid document id' });
    if (!query) return res.status(400).json({ error: 'No query provided' });
    const doc = STORE[id];
    const qVec = buildVector(query);
    // Score each chunk
    const scored = doc.chunks.map(c => ({ ...c, score: cosineSim(qVec, c.vector) }));
    scored.sort((a,b) => b.score - a.score);
    const top = scored.slice(0, 4).filter(s => s.score > 0);
    // Prepare a fake reply: concatenate top chunk texts and produce a brief "summary" (first 200 chars)
    let answer = '';
    const citations = [];
    if (top.length === 0) {
      answer = "I couldn't find specific text in the document matching your question. Try rephrasing.";
    } else {
      answer = top.map((t, idx) => {
        citations.push(t.page);
        return `From page ${t.page}: ${t.text.slice(0, 400)}${t.text.length>400 ? '...' : ''}`;
      }).join('\n\n');
      // Keep answer short-ish for UI
      answer = answer.slice(0, 1200);
    }
    // Return fake LLM response + citations
    return res.json({ answer, citations: Array.from(new Set(citations)) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to answer' });
  }
});

// Serve uploaded PDFs for viewer
app.get('/file/:id', (req, res) => {
  const id = req.params.id;
  const doc = STORE[id];
  if (!doc) return res.status(404).send('Not found');
  res.sendFile(path.resolve(doc.path));
});

const PORT = process.env.PORT || 5178;
app.listen(PORT, () => console.log(`Backend listening on ${PORT}`));