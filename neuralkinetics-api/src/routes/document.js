import express from 'express';
import { askGroqJson } from '../lib/groq.js';

const router = express.Router();

function validDoc(text) {
  if (!text || typeof text !== 'string') return 'Document text is required.';
  if (text.trim().length < 100) return 'That document looks too short to work with.';
  return null;
}

/* ============================================================================
 * 1) SMART SUMMARY — POST /api/document/summary
 * ========================================================================== */
const SUMMARY_PROMPT = `You are an expert at distilling documents. Summarize the
document clearly. Return ONLY valid JSON:
{
  "title": "<inferred document title/topic>",
  "tldr": "<one or two sentence summary>",
  "keyPoints": ["<main point>", ...],
  "sections": [{"heading":"<section topic>","summary":"<2-3 sentence summary>"}],
  "takeaways": ["<actionable or notable takeaway>", ...]
}
Rules: 4-8 keyPoints; 2-6 sections; 2-5 takeaways; concise and faithful to the text.`;

router.post('/summary', async (req, res) => {
  const { docText } = req.body;
  const err = validDoc(docText);
  if (err) return res.status(400).json({ error: err });
  const r = await askGroqJson({ systemPrompt: SUMMARY_PROMPT, userContent: docText, maxChars: 18000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ summary: r.data });
});

/* ============================================================================
 * 2) ASK QUESTIONS — POST /api/document/ask
 * The doc + a user question → an answer grounded in the doc.
 * ========================================================================== */
const ASK_PROMPT = `You answer questions strictly using the provided document.
Return ONLY valid JSON:
{
  "answer": "<clear answer to the question, based only on the document>",
  "foundInDocument": <true|false whether the answer is actually supported>,
  "relevantQuotes": ["<short supporting excerpt from the document>", ...]
}
Rules: if the document doesn't contain the answer, set foundInDocument false and
say so in answer. 0-3 short relevantQuotes.`;

router.post('/ask', async (req, res) => {
  const { docText, question } = req.body;
  const err = validDoc(docText);
  if (err) return res.status(400).json({ error: err });
  if (!question || question.trim().length < 3) {
    return res.status(400).json({ error: 'Please enter a question.' });
  }
  const content = `DOCUMENT:\n${docText}\n\n---\n\nQUESTION: ${question}`;
  const r = await askGroqJson({ systemPrompt: ASK_PROMPT, userContent: content, maxChars: 18000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ result: r.data });
});

/* ============================================================================
 * 3) STUDY NOTES — POST /api/document/notes
 * ========================================================================== */
const NOTES_PROMPT = `You are a study coach turning a document into clean, useful
study notes. Return ONLY valid JSON:
{
  "topic": "<document topic>",
  "notes": [
    {"heading":"<subtopic>","points":["<concise study point>", ...]}
  ],
  "definitions": [{"term":"<key term>","meaning":"<short definition>"}],
  "summary": "<one paragraph recap>"
}
Rules: 3-7 note groups with 2-6 points each; 0-8 definitions; well organized for revision.`;

router.post('/notes', async (req, res) => {
  const { docText } = req.body;
  const err = validDoc(docText);
  if (err) return res.status(400).json({ error: err });
  const r = await askGroqJson({ systemPrompt: NOTES_PROMPT, userContent: docText, maxChars: 18000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ notes: r.data });
});

/* ============================================================================
 * 4) FLASHCARDS — POST /api/document/flashcards
 * ========================================================================== */
const FLASH_PROMPT = `You create study flashcards from a document. Return ONLY
valid JSON:
{
  "topic": "<document topic>",
  "cards": [{"front":"<question or term>","back":"<answer or definition>"}]
}
Rules: 6-12 cards; fronts are clear prompts; backs are concise and correct.`;

router.post('/flashcards', async (req, res) => {
  const { docText } = req.body;
  const err = validDoc(docText);
  if (err) return res.status(400).json({ error: err });
  const r = await askGroqJson({ systemPrompt: FLASH_PROMPT, userContent: docText, maxChars: 18000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ flashcards: r.data });
});

/* ============================================================================
 * 5) QUIZ — POST /api/document/quiz
 * Multiple-choice questions with the correct index + explanation.
 * ========================================================================== */
const QUIZ_PROMPT = `You create a multiple-choice quiz from a document. Return
ONLY valid JSON:
{
  "topic": "<document topic>",
  "questions": [
    {
      "question": "<question>",
      "options": ["<opt A>", "<opt B>", "<opt C>", "<opt D>"],
      "correctIndex": <0-3 index of the correct option>,
      "explanation": "<why that answer is correct>"
    }
  ]
}
Rules: 5-8 questions; exactly 4 options each; exactly one correct; base every
question and answer on the document.`;

router.post('/quiz', async (req, res) => {
  const { docText } = req.body;
  const err = validDoc(docText);
  if (err) return res.status(400).json({ error: err });
  const r = await askGroqJson({ systemPrompt: QUIZ_PROMPT, userContent: docText, maxChars: 18000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ quiz: r.data });
});

/* ============================================================================
 * 6) DOCUMENT CHAT (RAG) — POST /api/document/chat
 *
 * RAG = Retrieval-Augmented Generation. Instead of sending the whole document
 * every time, we:
 *   1. CHUNK the document into small overlapping pieces.
 *   2. RETRIEVE the few chunks most relevant to the question (keyword scoring).
 *   3. GENERATE an answer from ONLY those chunks + the question.
 *
 * This is "RAG-lite": real production RAG replaces step 2 with vector
 * embeddings + a vector database (e.g. Pinecone) for semantic search. The
 * architecture here is identical — only the retrieval method differs.
 * ========================================================================== */

// 1) CHUNK: split text into ~800-char pieces with a little overlap.
function chunkText(text, size = 800, overlap = 150) {
  const chunks = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + size));
    i += size - overlap;
  }
  return chunks;
}

// 2) RETRIEVE: score each chunk by how many question words it contains.
function retrieveTopChunks(chunks, question, topN = 4) {
  const stop = new Set(['the','a','an','is','are','of','to','in','on','and','or','what','how','why','does','do','did','for','with','this','that','it']);
  const qWords = question.toLowerCase().split(/\W+/).filter((w) => w.length > 2 && !stop.has(w));

  const scored = chunks.map((chunk, idx) => {
    const lower = chunk.toLowerCase();
    let score = 0;
    for (const w of qWords) {
      // count occurrences of each question word in the chunk
      const matches = lower.split(w).length - 1;
      score += matches;
    }
    return { idx, chunk, score };
  });

  scored.sort((a, b) => b.score - a.score);
  // keep chunks with any relevance; fall back to first chunks if none match
  const relevant = scored.filter((c) => c.score > 0).slice(0, topN);
  return (relevant.length ? relevant : scored.slice(0, topN)).map((c) => c.chunk);
}

const CHAT_PROMPT = `You are answering questions about a document using ONLY the
provided excerpts (the most relevant parts retrieved for this question).
Return ONLY valid JSON:
{
  "answer": "<answer based only on the excerpts>",
  "foundInDocument": <true|false>,
  "usedContext": "<one short phrase describing what part of the doc you used>"
}
If the excerpts don't contain the answer, set foundInDocument false and say so.`;

router.post('/chat', async (req, res) => {
  const { docText, question } = req.body;
  const err = validDoc(docText);
  if (err) return res.status(400).json({ error: err });
  if (!question || question.trim().length < 3) {
    return res.status(400).json({ error: 'Please enter a question.' });
  }

  // RAG pipeline: chunk -> retrieve -> generate
  const chunks = chunkText(docText);
  const topChunks = retrieveTopChunks(chunks, question);
  const context = topChunks.map((c, i) => `EXCERPT ${i + 1}:\n${c}`).join('\n\n');

  const content = `RELEVANT DOCUMENT EXCERPTS:\n${context}\n\n---\n\nQUESTION: ${question}`;
  const r = await askGroqJson({ systemPrompt: CHAT_PROMPT, userContent: content, maxChars: 12000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ result: { ...r.data, chunksSearched: chunks.length, chunksUsed: topChunks.length } });
});

export default router;
