# NeuralKinetics — Frontend

React 19 + Vite frontend for NeuralKinetics, a premium AI workspace platform with three intelligent departments: Resume Intelligence, Developer Intelligence, and Document Intelligence.

## Tech Stack

- **React 19** with Vite
- **Motion** (motion/react) for animations
- **highlight.js** for syntax highlighting
- **jsPDF** for PDF export
- **pdfjs-dist** for browser-side PDF text extraction
- **lucide-react** for icons
- Plain CSS (no Tailwind)

## Project Structure

```
src/
├── components/
│   ├── features/          # All 19 AI feature components
│   │   ├── shared/        # Reusable UI: CodeBlock, CodeInput, DocUpload,
│   │   │                  # Skeleton, EmptyState, FeatureUI, ResultActions
│   │   ├── JobFinder/     # Job & Internship Finder (featured)
│   │   ├── ResumeAnalysis/
│   │   ├── AtsScore/
│   │   ├── JobMatch/
│   │   ├── SkillGap/
│   │   ├── CoverLetter/
│   │   ├── MockInterview/
│   │   ├── CodeExplanation/
│   │   ├── CodeReview/
│   │   ├── BugDetection/
│   │   ├── UnitTests/
│   │   ├── ReadmeGen/
│   │   ├── CodeTranslation/
│   │   ├── SmartSummary/
│   │   ├── AskDoc/
│   │   ├── StudyNotes/
│   │   ├── Flashcards/
│   │   ├── Quiz/
│   │   └── DocChat/
│   ├── FeatureHub/        # Workspace feature grid + active feature router
│   ├── WorkspaceOverlay/  # Floating overlay window system
│   ├── HistoryBar/        # Global history + favorites panel
│   ├── Navbar/            # Navigation with auth
│   ├── Hero/              # Landing hero section
│   ├── Modules/           # Workspace cards section
│   ├── Workspaces/        # Full capabilities section
│   ├── Workspace/         # Connected ecosystem section
│   ├── CTA/               # Call to action
│   └── SiteFooter/        # Footer
├── context/
│   ├── AuthContext.jsx    # JWT auth — signup, login, session restore
│   ├── WorkspaceContext.jsx
│   ├── HistoryContext.jsx # Per-user history via MongoDB
│   ├── FavoritesContext.jsx
│   └── ToastContext.jsx
├── lib/
│   ├── api.js             # All API helper functions
│   ├── pdf.js             # Browser PDF text extraction
│   └── export.js          # Export results as .txt or .pdf
├── data/
│   └── workspaces.js      # Single source of truth for all workspaces and features
└── animations/
    └── variants.js        # Shared animation constants
```

## Getting Started

### Prerequisites

- Node.js 18+
- The NeuralKinetics API backend running on port 5000

### Installation

```bash
# Clone the repo
git clone https://github.com/your-username/neuralkinetics.git
cd neuralkinetics

# Install dependencies
npm install

# Create your environment file
cp .env.example .env
```

### Environment Variables

Create a `.env` file in the root:

```env
VITE_API_URL=http://localhost:5000
```

### Running Locally

```bash
npm run dev
```

The app runs at `http://localhost:5173`.

### Building for Production

```bash
npm run build
```

## Features

### Resume Intelligence
- **Job & Internship Finder** — searches Adzuna and Jooble APIs for real job listings and uses AI to rank them against your resume
- Resume Analysis — scored review with strengths, weaknesses, and suggestions
- ATS Score Analysis — simulates how applicant tracking systems parse your resume
- Job Description Matching — compares your resume against a specific job posting
- Skill Gap Analysis — identifies skills a target role requires that your resume lacks
- Cover Letter Generator — writes a tailored cover letter from your resume
- Mock Interview — 10-question AI interview with a final scored debrief

### Developer Intelligence
- Code Explanation — plain-language walkthrough of any code
- AI Code Review — severity-tagged issues (critical / warning / suggestion)
- Bug Detection — finds likely bugs and edge cases with fixes
- Unit Test Generator — produces runnable tests in the right framework
- README Generator — writes a polished project README from your code
- Code Translation — translates code between 12 languages, idiomatically

### Document Intelligence
- Smart Summary — structured summary with key points and takeaways
- Ask Questions — answers questions grounded in your document
- Study Notes Generator — organized notes and key term definitions
- Flashcard Generator — interactive flip-card flashcards
- Quiz Generator — interactive multiple-choice quiz with scoring
- Document Chat (RAG) — retrieval-augmented generation chat with your document

## Architecture Notes

- All AI calls go through the backend; the Groq API key is never exposed to the browser.
- Auth uses JWT tokens stored in localStorage. Sessions restore on page refresh via `/api/auth/me`.
- History and favorites are stored per user in MongoDB.
- The `FEATURE_COMPONENTS` map in `FeatureHub.jsx` routes feature IDs to their components.
- Feature data (labels, descriptions, live status) is the single source of truth in `src/data/workspaces.js`.

## Planned Upgrades

- Deployment to Netlify (frontend) and Render (backend)
- Production RAG with real embeddings and a vector database (Pinecone / Chroma)
- Additional job sources for broader coverage
- Cross-workspace intelligence (resume skills feeding into skill gap analysis, etc.)
- Application tracker and company research features