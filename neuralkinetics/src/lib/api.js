const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/** Shared fetch helper — every feature reuses this. */
async function postJson(path, body) {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed. Please try again.');
  return data;
}

export async function analyzeResume(resumeText) {
  return (await postJson('/api/resume/analyze', { resumeText })).analysis;
}
export async function atsScore(resumeText) {
  return (await postJson('/api/resume/ats', { resumeText })).ats;
}
export async function matchJob(resumeText, jobText) {
  return (await postJson('/api/resume/match', { resumeText, jobText })).match;
}
export async function skillGap(resumeText, role) {
  return (await postJson('/api/resume/skill-gap', { resumeText, role })).skillGap;
}
export async function coverLetter(resumeText, jobText) {
  return (await postJson('/api/resume/cover-letter', { resumeText, jobText })).cover;
}
// Mock interview — conversational. Ask for the next question given history.
export async function interviewNext(resumeText, history) {
  return (await postJson('/api/resume/interview/next', { resumeText, history })).next;
}
// Grade the whole interview at the end.
export async function interviewScore(resumeText, history) {
  return (await postJson('/api/resume/interview/score', { resumeText, history })).result;
}
export async function findJobs({ resumeText, keywords, city, workMode, jobType }) {
  return (await postJson('/api/resume/find-jobs', { resumeText, keywords, city, workMode, jobType })).jobs;
}

/* ---- Developer Intelligence ---- */
export async function explainCode(code, language) {
  return (await postJson('/api/developer/explain', { code, language })).explanation;
}
export async function reviewCode(code, language) {
  return (await postJson('/api/developer/review', { code, language })).review;
}
export async function detectBugs(code, language) {
  return (await postJson('/api/developer/bugs', { code, language })).bugs;
}
export async function generateTests(code, language) {
  return (await postJson('/api/developer/tests', { code, language })).tests;
}
export async function generateReadme(code, language) {
  return (await postJson('/api/developer/readme', { code, language })).readme;
}
export async function translateCode(code, language, targetLanguage) {
  return (await postJson('/api/developer/translate', { code, language, targetLanguage })).translation;
}

/* ---- Document Intelligence ---- */
export async function summarizeDoc(docText) {
  return (await postJson('/api/document/summary', { docText })).summary;
}
export async function askDoc(docText, question) {
  return (await postJson('/api/document/ask', { docText, question })).result;
}
export async function studyNotes(docText) {
  return (await postJson('/api/document/notes', { docText })).notes;
}
export async function makeFlashcards(docText) {
  return (await postJson('/api/document/flashcards', { docText })).flashcards;
}
export async function makeQuiz(docText) {
  return (await postJson('/api/document/quiz', { docText })).quiz;
}
export async function chatDoc(docText, question) {
  return (await postJson('/api/document/chat', { docText, question })).result;
}

/* ---- Auth & History (real backend) ---- */

// Read the saved token (set on login/signup).
function getToken() {
  try { return localStorage.getItem('nk_token'); } catch { return null; }
}

// POST with the auth token attached.
async function postAuth(path, body) {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed.');
  return data;
}

export async function authSignup(name, email, password) {
  return postJson('/api/auth/signup', { name, email, password });
}
export async function authLogin(email, password) {
  return postJson('/api/auth/login', { email, password });
}
export async function authMe() {
  const res = await fetch(`${API_URL}/api/auth/me`, {
    headers: getToken() ? { Authorization: `Bearer ${getToken()}` } : {},
  });
  if (!res.ok) throw new Error('Not authenticated');
  return (await res.json()).user;
}
export async function fetchHistory() {
  const res = await fetch(`${API_URL}/api/history`, {
    headers: getToken() ? { Authorization: `Bearer ${getToken()}` } : {},
  });
  if (!res.ok) throw new Error('Could not load history');
  return (await res.json()).entries;
}
export async function saveHistory(entry) {
  return postAuth('/api/history', entry);
}
export async function clearHistoryApi() {
  const res = await fetch(`${API_URL}/api/history`, {
    method: 'DELETE',
    headers: getToken() ? { Authorization: `Bearer ${getToken()}` } : {},
  });
  if (!res.ok) throw new Error('Could not clear history');
  return true;
}

/* ---- Favorites ---- */
export async function fetchFavorites() {
  const res = await fetch(`${API_URL}/api/favorites`, {
    headers: getToken() ? { Authorization: `Bearer ${getToken()}` } : {},
  });
  if (!res.ok) throw new Error('Could not load favorites');
  return (await res.json()).favorites;
}
export async function addFavorite(entry) {
  return postAuth('/api/favorites', entry);
}
export async function removeFavorite(id) {
  const res = await fetch(`${API_URL}/api/favorites/${id}`, {
    method: 'DELETE',
    headers: getToken() ? { Authorization: `Bearer ${getToken()}` } : {},
  });
  if (!res.ok) throw new Error('Could not remove favorite');
  return true;
}
