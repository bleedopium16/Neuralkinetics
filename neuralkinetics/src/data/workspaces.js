import { FileText, Code2, FileSearch } from 'lucide-react';

/**
 * Single source of truth for the three AI workspaces.
 *
 * Each workspace now has exactly its 6 real features. `capabilities` (the
 * marketing strings shown in Full Capabilities + Modules) mirror those 6, so
 * the public page and the hub never disagree.
 *
 * `features[]` drives the hub (live = built & clickable).
 * `capabilities[]` are display strings for the Full Capabilities section.
 */
export const WORKSPACES = [
  {
    id: 'resume',
    icon: FileText,
    name: 'Resume Intelligence',
    builds: 'careers',
    tagline: 'Your complete career workspace.',
    description:
      'An AI career environment for building stronger resumes, preparing for interviews, and optimizing every application to get hired faster.',
    signature: ['ATS Score', 'Job Match', 'Mock Interview'],
    features: [
      { id: 'job-finder', label: 'Job & Internship Finder', desc: 'Find and rank real jobs and internships matched to your resume.', live: true, special: true, wide: true },
      { id: 'resume-analysis', label: 'Resume Analysis', desc: 'Score your resume with strengths, weaknesses and fixes.', live: true },
      { id: 'ats-score', label: 'ATS Score Analysis', desc: 'See how applicant tracking systems read your resume.', live: true },
      { id: 'jd-match', label: 'Job Description Matching', desc: 'Match your resume against a specific job posting.', live: true },
      { id: 'skill-gap', label: 'Skill Gap Analysis', desc: 'Find the skills a target role wants that you are missing.', live: true },
      { id: 'cover-letter', label: 'Cover Letter Generator', desc: 'Draft a tailored cover letter from your resume and a role.', live: true },
      { id: 'interview-qs', label: 'Mock Interview', desc: 'A 10-question AI interview that scores your answers.', live: true },
    ],
  },
  {
    id: 'developer',
    icon: Code2,
    name: 'Developer Intelligence',
    builds: 'software',
    tagline: 'Your AI development companion.',
    description:
      'An AI workspace that assists across the development lifecycle — explaining, reviewing, testing, documenting and translating your code.',
    signature: ['Code Review', 'Bug Detection', 'Unit Tests'],
    features: [
      { id: 'code-explain', label: 'Code Explanation', desc: 'Explain any code in plain language.', live: true },
      { id: 'code-review', label: 'AI Code Review', desc: 'Senior-level review with severity-tagged issues.', live: true },
      { id: 'bug-detect', label: 'Bug Detection', desc: 'Find likely bugs and edge cases with fixes.', live: true },
      { id: 'unit-tests', label: 'Unit Test Generator', desc: 'Generate runnable unit tests for your code.', live: true },
      { id: 'readme-gen', label: 'README Generator', desc: 'Create a polished README from your project.', live: true },
      { id: 'code-translate', label: 'Code Translation', desc: 'Translate code between languages, idiomatically.', live: true },
    ],
  },
  {
    id: 'document',
    icon: FileSearch,
    name: 'Document Intelligence',
    builds: 'knowledge',
    tagline: 'Your intelligent research assistant.',
    description:
      'An AI workspace that turns documents into structured knowledge — summarizing, answering questions, and helping you study and revise.',
    signature: ['Smart Summary', 'Study Notes', 'Document Chat'],
    features: [
      { id: 'smart-summary', label: 'Smart Summary', desc: 'Summarize any document in seconds.', live: true },
      { id: 'ask-questions', label: 'Ask Questions', desc: 'Ask questions and get answers from your document.', live: true },
      { id: 'study-notes', label: 'Study Notes Generator', desc: 'Turn documents into clean study notes.', live: true },
      { id: 'flashcards', label: 'Flashcard Generator', desc: 'Auto-generate flashcards to revise.', live: true },
      { id: 'quiz', label: 'Quiz Generator', desc: 'Create a quiz from your document.', live: true },
      { id: 'doc-chat', label: 'Document Chat (RAG)', desc: 'Chat with your documents using retrieval.', live: true },
    ],
  },
];

// Derived: the marketing capability strings mirror each workspace's 6 features.
WORKSPACES.forEach((w) => {
  w.capabilities = w.features.map((f) => f.label);
});
