import express from 'express';
import { askGroqJson } from '../lib/groq.js';

const router = express.Router();

function validResumeText(resumeText) {
  if (!resumeText || typeof resumeText !== 'string') return 'resumeText is required.';
  if (resumeText.trim().length < 50) return 'That resume looks too short to analyze.';
  return null;
}
function validJobText(jobText) {
  if (!jobText || typeof jobText !== 'string') return 'A job description is required.';
  if (jobText.trim().length < 30) return 'That job description looks too short.';
  return null;
}

/* ============================================================================
 * 1) RESUME ANALYSIS — POST /api/resume/analyze
 * ========================================================================== */
const ANALYZE_PROMPT = `You are an expert technical recruiter and resume reviewer.
Analyze the resume text and return ONLY a valid JSON object matching:
{
  "score": <integer 0-100>,
  "summary": "<one or two sentence verdict>",
  "strengths": ["<item>", ...],
  "weaknesses": ["<item>", ...],
  "suggestions": ["<actionable item>", ...]
}
Rules: 3-5 items per list; each one concise sentence; score on clarity, impact,
quantified results, relevance and structure. If not a resume, score 0.`;

router.post('/analyze', async (req, res) => {
  const { resumeText } = req.body;
  const err = validResumeText(resumeText);
  if (err) return res.status(400).json({ error: err });
  const r = await askGroqJson({ systemPrompt: ANALYZE_PROMPT, userContent: resumeText });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ analysis: r.data });
});

/* ============================================================================
 * 2) ATS SCORE — POST /api/resume/ats
 * ========================================================================== */
const ATS_PROMPT = `You are an Applicant Tracking System (ATS) simulator.
Evaluate how well the resume parses and ranks in automated hiring software.
Return ONLY valid JSON:
{
  "atsScore": <integer 0-100>,
  "verdict": "<one sentence>",
  "categories": [{"name":"<name>","score":<0-100>,"note":"<one sentence>"}],
  "missingKeywords": ["<keyword>", ...],
  "quickFixes": ["<fix>", ...]
}
Use exactly these 5 category names: "Formatting & Parseability",
"Keyword Optimization", "Section Headers", "Contact Information",
"Measurable Impact". Rules: 3-6 missingKeywords; 3-5 quickFixes; each note/fix
one concise sentence. If not a resume, atsScore 0.`;

router.post('/ats', async (req, res) => {
  const { resumeText } = req.body;
  const err = validResumeText(resumeText);
  if (err) return res.status(400).json({ error: err });
  const r = await askGroqJson({ systemPrompt: ATS_PROMPT, userContent: resumeText });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ ats: r.data });
});

/* ============================================================================
 * 3) JOB DESCRIPTION MATCHING — POST /api/resume/match
 * TWO inputs: resume + job description.
 * ========================================================================== */
const MATCH_PROMPT = `You are a recruiter matching a candidate's resume to a job
description. Compare them and return ONLY valid JSON:
{
  "matchScore": <integer 0-100 how well the resume fits the job>,
  "verdict": "<one sentence overall fit summary>",
  "matchingSkills": ["<skill present in both>", ...],
  "missingSkills": ["<skill the job wants but resume lacks>", ...],
  "recommendations": ["<actionable step to improve the match>", ...]
}
Rules: 3-8 items per list; each concise; base the score on skills, experience
and keyword overlap between the resume and the job description.`;

router.post('/match', async (req, res) => {
  const { resumeText, jobText } = req.body;
  const e1 = validResumeText(resumeText);
  if (e1) return res.status(400).json({ error: e1 });
  const e2 = validJobText(jobText);
  if (e2) return res.status(400).json({ error: e2 });

  const content = `RESUME:\n${resumeText}\n\n---\n\nJOB DESCRIPTION:\n${jobText}`;
  const r = await askGroqJson({ systemPrompt: MATCH_PROMPT, userContent: content, maxChars: 16000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ match: r.data });
});

/* ============================================================================
 * 4) SKILL GAP ANALYSIS — POST /api/resume/skill-gap
 * TWO inputs: resume + target role (short text, not a full posting).
 * ========================================================================== */
const SKILLGAP_PROMPT = `You are a career coach. Given a resume and a target role,
identify the skill gaps the candidate must close. Return ONLY valid JSON:
{
  "role": "<the target role, echoed cleanly>",
  "readiness": <integer 0-100 how ready they are for this role>,
  "summary": "<one sentence>",
  "haveSkills": ["<relevant skill they already have>", ...],
  "gapSkills": [{"skill":"<missing skill>","why":"<why it matters, one sentence>","priority":"high|medium|low"}],
  "learningPath": ["<ordered step to close the gaps>", ...]
}
Rules: 3-8 haveSkills; 3-8 gapSkills; 3-6 learningPath steps in sensible order.`;

router.post('/skill-gap', async (req, res) => {
  const { resumeText, role } = req.body;
  const e1 = validResumeText(resumeText);
  if (e1) return res.status(400).json({ error: e1 });
  if (!role || role.trim().length < 2) {
    return res.status(400).json({ error: 'Please enter a target role.' });
  }
  const content = `TARGET ROLE: ${role}\n\nRESUME:\n${resumeText}`;
  const r = await askGroqJson({ systemPrompt: SKILLGAP_PROMPT, userContent: content });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ skillGap: r.data });
});

/* ============================================================================
 * 5) COVER LETTER GENERATOR — POST /api/resume/cover-letter
 * Output is PROSE (not lists) — shows the pipeline flexing to text output.
 * ========================================================================== */
const COVER_PROMPT = `You are a professional writer creating a tailored cover
letter from a resume (and an optional job description). Return ONLY valid JSON:
{
  "coverLetter": "<the full cover letter as a single string with \\n line breaks>",
  "tone": "<one or two word tone description>",
  "tips": ["<short tip for personalizing further>", ...]
}
Rules: cover letter 3-4 short paragraphs, professional and specific, no
placeholders like [Company] unless the info is truly missing; 2-4 tips.`;

router.post('/cover-letter', async (req, res) => {
  const { resumeText, jobText } = req.body;
  const err = validResumeText(resumeText);
  if (err) return res.status(400).json({ error: err });
  const content = jobText && jobText.trim().length > 20
    ? `RESUME:\n${resumeText}\n\n---\n\nJOB DESCRIPTION:\n${jobText}`
    : `RESUME:\n${resumeText}\n\n(No job description provided — write a strong general cover letter.)`;
  const r = await askGroqJson({ systemPrompt: COVER_PROMPT, userContent: content, maxChars: 16000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ cover: r.data });
});

/* ============================================================================
 * 6) MOCK INTERVIEW (conversational) — POST /api/resume/interview/next
 *                                      POST /api/resume/interview/score
 *
 * This is a CONVERSATION, not a one-shot. The frontend sends the resume plus
 * the Q&A history each turn; the AI asks the next question. After the last
 * answer, the frontend calls /score to grade the whole interview.
 * ========================================================================== */

const TOTAL_QUESTIONS = 10;

const NEXT_PROMPT = `You are conducting a mock job interview based on the
candidate's resume. You ask ONE question at a time, tailored to their resume and
building naturally on their previous answers. Mix technical, behavioral,
experience and situational questions across the interview.

You will receive the resume and the conversation so far. Return ONLY valid JSON:
{
  "question": "<the next interview question>",
  "category": "technical|behavioral|experience|situational",
  "questionNumber": <integer, which question this is>
}
Ask exactly one question. Do not repeat earlier questions. Do not add commentary.`;

router.post('/interview/next', async (req, res) => {
  const { resumeText, history } = req.body;
  const err = validResumeText(resumeText);
  if (err) return res.status(400).json({ error: err });

  const askedSoFar = Array.isArray(history) ? history.length : 0;

  // Build a readable transcript of the conversation so far.
  const transcript = (history || [])
    .map((h, i) => `Q${i + 1}: ${h.question}\nAnswer: ${h.answer}`)
    .join('\n\n') || '(no questions asked yet)';

  const content = `RESUME:
${resumeText}

CONVERSATION SO FAR:
${transcript}

Ask question number ${askedSoFar + 1} of ${TOTAL_QUESTIONS}.`;

  const r = await askGroqJson({ systemPrompt: NEXT_PROMPT, userContent: content, maxChars: 16000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ next: { ...r.data, total: TOTAL_QUESTIONS } });
});

const SCORE_PROMPT = `You are an interview coach. You are given a candidate's
resume and a full mock-interview transcript (questions + their answers). Grade
their overall interview performance. Return ONLY valid JSON:
{
  "score": <integer 0-100 overall interview performance>,
  "summary": "<two or three sentence overall assessment>",
  "strengths": ["<what they did well>", ...],
  "improvements": ["<specific, actionable improvement>", ...],
  "tips": ["<practical tip for their next real interview>", ...]
}
Rules: 3-5 items per list; judge answers on relevance, specificity, structure
(e.g. STAR method), and evidence. Be honest but encouraging.`;

router.post('/interview/score', async (req, res) => {
  const { resumeText, history } = req.body;
  const err = validResumeText(resumeText);
  if (err) return res.status(400).json({ error: err });
  if (!Array.isArray(history) || history.length === 0) {
    return res.status(400).json({ error: 'No interview answers to score.' });
  }

  const transcript = history
    .map((h, i) => `Q${i + 1} (${h.category || 'general'}): ${h.question}\nAnswer: ${h.answer}`)
    .join('\n\n');

  const content = `RESUME:
${resumeText}

INTERVIEW TRANSCRIPT:
${transcript}`;
  const r = await askGroqJson({ systemPrompt: SCORE_PROMPT, userContent: content, maxChars: 18000 });
  if (!r.ok) return res.status(502).json({ error: r.error });
  return res.json({ result: r.data });
});

/* ============================================================================
 * 7) JOB & INTERNSHIP FINDER — POST /api/resume/find-jobs
 *
 * Flow: search a REAL job API (Adzuna) with the user's filters, then have the
 * AI rank the results against their resume and explain each fit.
 *
 * We use Adzuna (developer.adzuna.com) — a legal, free job-search API — instead
 * of scraping LinkedIn/Indeed (which forbid it). Results include real apply
 * links; the user clicks through and applies themselves.
 * ========================================================================== */

// Country config: Adzuna country code + currency formatting for salaries.
const JOB_COUNTRY = 'in'; // 'in'=India, 'gb'=UK, 'us'=USA, etc.

// Currency symbol + locale per country, used to format salary numbers nicely.
const CURRENCY = {
  in: { symbol: '\u20b9', locale: 'en-IN' }, // rupee
  gb: { symbol: '\u00a3', locale: 'en-GB' }, // pound
  us: { symbol: '$', locale: 'en-US' },
  au: { symbol: 'A$', locale: 'en-AU' },
  ca: { symbol: 'C$', locale: 'en-CA' },
};

// Turn min/max numbers into a clean money string, e.g. "\u20b95,00,000\u2013\u20b910,00,000".
function formatSalary(min, max, country = JOB_COUNTRY) {
  if (!min) return null;
  const cur = CURRENCY[country] || { symbol: '', locale: 'en-US' };
  const fmt = (n) => cur.symbol + Math.round(n).toLocaleString(cur.locale);
  const lo = fmt(min);
  if (!max || Math.round(max) === Math.round(min)) return lo;
  return `${lo}\u2013${fmt(max)}`;
}

/* ---- Source 1: Adzuna ---- */
async function searchAdzuna({ keywords, city, workMode, jobType }) {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) return { ok: false, jobs: [], error: 'adzuna-not-configured' };

  const isInternship = jobType === 'internship';
  const baseWords = keywords && keywords.trim() ? keywords.trim() : 'developer';
  let what = isInternship ? `${baseWords} intern` : baseWords;

  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    results_per_page: '20',
    what,
    'content-type': 'application/json',
  });
  if (isInternship) {
    params.set('title_only', 'intern');
    params.set('category', 'graduate-jobs');
  }
  if (city && city.trim()) params.set('where', city.trim());
  if (workMode === 'remote') { what = `${what} remote`; params.set('what', what); }

  const url = `https://api.adzuna.com/v1/api/jobs/${JOB_COUNTRY}/search/1?${params.toString()}`;
  try {
    const resp = await fetch(url);
    if (!resp.ok) {
      console.error('Adzuna error:', resp.status);
      return { ok: false, jobs: [], error: 'adzuna-failed' };
    }
    const data = await resp.json();
    const jobs = (data.results || []).map((j) => ({
      title: j.title,
      company: j.company?.display_name || 'Unknown',
      location: j.location?.display_name || city || '',
      description: (j.description || '').slice(0, 400),
      salary: formatSalary(j.salary_min, j.salary_max),
      url: j.redirect_url,
      source: 'Adzuna',
    }));
    return { ok: true, jobs };
  } catch (err) {
    console.error('Adzuna fetch error:', err.message);
    return { ok: false, jobs: [], error: 'adzuna-unreachable' };
  }
}

/* ---- Source 2: Jooble ---- */
async function searchJooble({ keywords, city, workMode, jobType }) {
  const key = process.env.JOOBLE_API_KEY;
  if (!key) return { ok: false, jobs: [], error: 'jooble-not-configured' };

  const isInternship = jobType === 'internship';
  const baseWords = keywords && keywords.trim() ? keywords.trim() : 'developer';
  const kw = isInternship ? `${baseWords} intern` : baseWords;
  const location = [city, workMode === 'remote' ? 'remote' : ''].filter(Boolean).join(' ');

  try {
    const resp = await fetch(`https://jooble.org/api/${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ keywords: kw, location }),
    });
    if (!resp.ok) {
      console.error('Jooble error:', resp.status);
      return { ok: false, jobs: [], error: 'jooble-failed' };
    }
    const data = await resp.json();
    const jobs = (data.jobs || []).slice(0, 20).map((j) => ({
      title: j.title,
      company: j.company || 'Unknown',
      location: j.location || city || '',
      description: (j.snippet || '').replace(/<[^>]*>/g, '').slice(0, 400),
      salary: j.salary && j.salary.trim() ? j.salary.trim() : null,
      url: j.link,
      source: 'Jooble',
    }));
    return { ok: true, jobs };
  } catch (err) {
    console.error('Jooble fetch error:', err.message);
    return { ok: false, jobs: [], error: 'jooble-unreachable' };
  }
}

// Merge results from multiple sources and drop near-duplicate listings.
function mergeAndDedupe(lists) {
  const seen = new Set();
  const merged = [];
  for (const jobs of lists) {
    for (const j of jobs) {
      // Dedupe on title+company (normalized). Different boards often repost the same role.
      const kkey = `${(j.title || '').toLowerCase().trim()}|${(j.company || '').toLowerCase().trim()}`;
      if (seen.has(kkey)) continue;
      seen.add(kkey);
      merged.push(j);
    }
  }
  return merged;
}

const RANK_PROMPT = `You are a career advisor ranking real job listings against a
candidate's resume. You are given the resume and a list of jobs (as JSON).
Rank the jobs from best to worst fit for THIS candidate.

Return ONLY valid JSON:
{
  "ranked": [
    {
      "index": <the job's original index number>,
      "fitScore": <integer 0-100 how well it matches the resume>,
      "reason": "<one sentence on why it fits or doesn't>"
    }
  ]
}
Rank ALL provided jobs. Base fit on skills, experience level and role relevance.`;

router.post('/find-jobs', async (req, res) => {
  const { resumeText, keywords, city, workMode, jobType } = req.body;
  const err = validResumeText(resumeText);
  if (err) return res.status(400).json({ error: err });

  // 1) Search all configured job sources in parallel.
  const [adzuna, jooble] = await Promise.all([
    searchAdzuna({ keywords, city, workMode, jobType }),
    searchJooble({ keywords, city, workMode, jobType }),
  ]);

  // If NEITHER source is configured, tell the user clearly.
  if (adzuna.error === 'adzuna-not-configured' && jooble.error === 'jooble-not-configured') {
    return res.status(502).json({ error: 'Job search is not configured on the server.' });
  }

  const allJobs = mergeAndDedupe([adzuna.jobs, jooble.jobs]);
  if (allJobs.length === 0) {
    return res.json({ jobs: [], message: 'No jobs found for those filters. Try broadening your search.' });
  }

  // 2) Ask the AI to rank the combined pool against the resume.
  const jobsForAI = allJobs.map((j, i) => ({
    index: i, title: j.title, company: j.company, location: j.location,
    description: j.description,
  }));
  const content = `RESUME:\n${resumeText}\n\n---\n\nJOBS (JSON):\n${JSON.stringify(jobsForAI)}`;
  const r = await askGroqJson({ systemPrompt: RANK_PROMPT, userContent: content, maxChars: 18000 });

  // 3) Merge AI ranking back in. If AI fails, return unranked.
  let jobs = allJobs.map((j) => ({ ...j, fitScore: null, reason: '' }));
  if (r.ok && Array.isArray(r.data.ranked)) {
    const byIndex = new Map(r.data.ranked.map((x) => [x.index, x]));
    jobs = jobs.map((j, i) => {
      const rank = byIndex.get(i);
      return rank ? { ...j, fitScore: rank.fitScore, reason: rank.reason } : j;
    });
    jobs.sort((a, b) => (b.fitScore ?? -1) - (a.fitScore ?? -1));
  }

  return res.json({ jobs, sources: { adzuna: adzuna.jobs.length, jooble: jooble.jobs.length } });
});

export default router;