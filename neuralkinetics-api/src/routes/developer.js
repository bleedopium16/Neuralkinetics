import express from 'express';
import { askGroqJson } from '../lib/groq.js';

const router = express.Router();

function validCode(code) {
  if (!code || typeof code !== 'string') return 'Code is required.';
  if (code.trim().length < 10) return 'That code snippet looks too short.';
  return null;
}

// Helper to build the user content with optional language.
function withLang(code, language) {
  return language ? `LANGUAGE: ${language}\n\nCODE:\n${code}` : `CODE:\n${code}`;
}

/* ============================================================================
 * 1) CODE EXPLANATION — POST /api/developer/explain
 * ========================================================================== */
const EXPLAIN_PROMPT = `You are a senior engineer explaining code clearly.
Return ONLY valid JSON:
{
  "language": "<detected or given language>",
  "overview": "<2-3 sentence plain-language summary>",
  "walkthrough": [{"part":"<label>","explanation":"<1-2 sentences>"}],
  "keyConcepts": ["<concept>", ...],
  "note": "<one caution or empty string>"
}
Rules: 3-8 walkthrough parts; 2-5 keyConcepts. If not code, say so in overview.`;

router.post('/explain', async (req, res) => {
  const { code, language } = req.body;
  const err = validCode(code);
  if (err) return res.status(400).json({ error: err });
  const r = await askGroqJson({ systemPrompt: EXPLAIN_PROMPT, userContent: withLang(code, language), maxChars: 14000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ explanation: r.data });
});

/* ============================================================================
 * 2) AI CODE REVIEW — POST /api/developer/review
 * Severity-tagged issues, like a real PR review.
 * ========================================================================== */
const REVIEW_PROMPT = `You are a senior engineer doing a thorough code review.
Return ONLY valid JSON:
{
  "language": "<detected or given language>",
  "score": <integer 0-100 code quality>,
  "summary": "<2-3 sentence overall assessment>",
  "issues": [
    {"severity":"critical|warning|suggestion","title":"<short issue title>","detail":"<what and why, 1-2 sentences>","fix":"<how to fix it>"}
  ],
  "positives": ["<something done well>", ...]
}
Rules: 3-10 issues ordered by severity (critical first); 2-4 positives.
Judge readability, correctness, performance, security and best practices.`;

router.post('/review', async (req, res) => {
  const { code, language } = req.body;
  const err = validCode(code);
  if (err) return res.status(400).json({ error: err });
  const r = await askGroqJson({ systemPrompt: REVIEW_PROMPT, userContent: withLang(code, language), maxChars: 14000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ review: r.data });
});

/* ============================================================================
 * 3) BUG DETECTION — POST /api/developer/bugs
 * ========================================================================== */
const BUGS_PROMPT = `You are a debugging expert. Find likely bugs and edge cases.
Return ONLY valid JSON:
{
  "language": "<detected or given language>",
  "bugsFound": <integer count>,
  "summary": "<one or two sentence overall>",
  "bugs": [
    {"severity":"high|medium|low","line":"<line hint or code fragment>","problem":"<what's wrong>","fix":"<the corrected approach>"}
  ],
  "edgeCases": ["<untested edge case to consider>", ...]
}
Rules: list real bugs only (0 is valid); 0-6 edgeCases. If no bugs, bugsFound 0
and explain in summary.`;

router.post('/bugs', async (req, res) => {
  const { code, language } = req.body;
  const err = validCode(code);
  if (err) return res.status(400).json({ error: err });
  const r = await askGroqJson({ systemPrompt: BUGS_PROMPT, userContent: withLang(code, language), maxChars: 14000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ bugs: r.data });
});

/* ============================================================================
 * 4) UNIT TEST GENERATOR — POST /api/developer/tests
 * Output includes a code string (rendered as a highlighted CodeBlock).
 * ========================================================================== */
const TESTS_PROMPT = `You are a testing expert. Write unit tests for the code.
Return ONLY valid JSON:
{
  "language": "<detected or given language>",
  "framework": "<test framework you used, e.g. Jest, pytest>",
  "testCode": "<the full unit test file as a single string with \\n line breaks>",
  "covers": ["<what this test verifies>", ...],
  "notes": ["<setup note or additional case to add>", ...]
}
Rules: tests must be runnable and idiomatic for the language; 2-6 covers;
0-4 notes. Choose the most common framework for the language.`;

router.post('/tests', async (req, res) => {
  const { code, language } = req.body;
  const err = validCode(code);
  if (err) return res.status(400).json({ error: err });
  const r = await askGroqJson({ systemPrompt: TESTS_PROMPT, userContent: withLang(code, language), maxChars: 14000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ tests: r.data });
});

/* ============================================================================
 * 5) README GENERATOR — POST /api/developer/readme
 * Output is markdown (rendered as a CodeBlock so it's copyable).
 * ========================================================================== */
const README_PROMPT = `You are a technical writer. Generate a professional README
for the given code/project. Return ONLY valid JSON:
{
  "projectName": "<inferred project name>",
  "readme": "<the full README in Markdown as a single string with \\n line breaks>",
  "sections": ["<section you included>", ...]
}
Rules: README should include title, description, features, installation, usage
and (if relevant) tech stack; well-formatted Markdown; 4-8 sections listed.`;

router.post('/readme', async (req, res) => {
  const { code, language } = req.body;
  const err = validCode(code);
  if (err) return res.status(400).json({ error: err });
  const r = await askGroqJson({ systemPrompt: README_PROMPT, userContent: withLang(code, language), maxChars: 14000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ readme: r.data });
});

/* ============================================================================
 * 6) CODE TRANSLATION — POST /api/developer/translate
 * TWO inputs: code + target language.
 * ========================================================================== */
const TRANSLATE_PROMPT = `You are a polyglot engineer. Translate the given code
into the target language, keeping behavior identical and idiomatic.
Return ONLY valid JSON:
{
  "fromLanguage": "<source language>",
  "toLanguage": "<target language>",
  "translatedCode": "<the translated code as a single string with \\n line breaks>",
  "notes": ["<important difference or caveat in the translation>", ...]
}
Rules: translated code must be idiomatic and complete; 1-5 notes on key
differences (libraries, syntax, paradigms).`;

router.post('/translate', async (req, res) => {
  const { code, language, targetLanguage } = req.body;
  const err = validCode(code);
  if (err) return res.status(400).json({ error: err });
  if (!targetLanguage || targetLanguage.trim().length < 1) {
    return res.status(400).json({ error: 'Please choose a target language.' });
  }
  const content = `${withLang(code, language)}\n\nTRANSLATE TO: ${targetLanguage}`;
  const r = await askGroqJson({ systemPrompt: TRANSLATE_PROMPT, userContent: content, maxChars: 14000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ translation: r.data });
});

export default router;
