# NeuralKinetics — Backend

Node.js + Express backend for NeuralKinetics. Handles all AI calls via Groq, authentication via JWT, and data persistence via MongoDB Atlas.

## Tech Stack

- **Node.js** (ESM) + **Express**
- **Groq SDK** — llama-3.3-70b-versatile
- **MongoDB Atlas** + **Mongoose**
- **bcryptjs** for password hashing
- **jsonwebtoken** for auth tokens

## Project Structure

```
src/
├── server.js              # Entry point — mounts routers, connects DB
├── lib/
│   ├── db.js              # MongoDB connection with public DNS fallback
│   └── groq.js            # Shared askGroqJson helper (lazy client init)
├── middleware/
│   └── auth.js            # requireAuth — verifies JWT Bearer token
├── models/
│   ├── User.js            # name, email, bcrypt-hashed password
│   ├── History.js         # Per-user AI run history
│   └── Favorite.js        # Per-user pinned results
└── routes/
    ├── auth.js            # POST /signup, POST /login, GET /me
    ├── history.js         # GET / POST / DELETE /api/history
    ├── favorites.js       # GET / POST / DELETE /:id /api/favorites
    ├── resume.js          # 7 resume routes incl. Job & Internship Finder
    ├── developer.js       # 6 developer routes
    └── document.js        # 6 document routes incl. RAG chat
```

## Getting Started

### Prerequisites

- Node.js 18+
- A MongoDB Atlas cluster (free M0 tier works fine)
- A Groq API key — [console.groq.com](https://console.groq.com)
- An Adzuna API key — [developer.adzuna.com](https://developer.adzuna.com)
- A Jooble API key — [jooble.org/api/about](https://jooble.org/api/about)

### Installation

```bash
# Clone the repo
git clone https://github.com/your-username/neuralkinetics-api.git
cd neuralkinetics-api

# Install dependencies
npm install

# Create your environment file
cp .env.example .env
```

### Environment Variables

Fill in `.env`:

```env
# Groq AI
GROQ_API_KEY=your_groq_api_key

# Server
PORT=5000
CLIENT_ORIGIN=http://localhost:5173

# MongoDB Atlas
# Get this from Atlas: Connect > Drivers > copy the connection string
# Replace <username>, <password>, and add your database name before the ?
MONGO_URI=mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/neuralkinetics?retryWrites=true&w=majority

# JWT — use a long random string, not something guessable
JWT_SECRET=a_long_random_secret_string_here

# Job search APIs
ADZUNA_APP_ID=your_adzuna_app_id
ADZUNA_APP_KEY=your_adzuna_app_key
JOOBLE_API_KEY=your_jooble_api_key
```

### MongoDB Atlas Setup

1. Create a free M0 cluster at [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas).
2. Create a database user (Database Access tab).
3. Allow network access from anywhere: Network Access > Add IP > 0.0.0.0/0.
4. Connect > Drivers > copy the SRV connection string.
5. Replace `<username>` and `<password>` and append your database name.

### Running Locally

```bash
npm run dev
```

You should see:

```
NeuralKinetics API listening on http://localhost:5000
MongoDB connected
```

If you see a DNS SRV error, the backend automatically retries using public DNS (1.1.1.1 / 8.8.8.8). This handles networks where the local DNS resolver blocks SRV lookups.

## API Routes

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/signup` | Create account, returns JWT |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Restore session from token |

### History (requires auth)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/history` | Get current user's history |
| POST | `/api/history` | Save a result |
| DELETE | `/api/history` | Clear all history |

### Favorites (requires auth)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/favorites` | Get pinned results |
| POST | `/api/favorites` | Pin a result |
| DELETE | `/api/favorites/:id` | Unpin one result |

### Resume Intelligence
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/resume/analyze` | Resume analysis |
| POST | `/api/resume/ats` | ATS score |
| POST | `/api/resume/match` | Job description matching |
| POST | `/api/resume/skill-gap` | Skill gap analysis |
| POST | `/api/resume/cover-letter` | Cover letter generator |
| POST | `/api/resume/interview/next` | Next mock interview question |
| POST | `/api/resume/interview/score` | Score completed interview |
| POST | `/api/resume/find-jobs` | Job & Internship Finder |

### Developer Intelligence
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/developer/explain` | Code explanation |
| POST | `/api/developer/review` | AI code review |
| POST | `/api/developer/bugs` | Bug detection |
| POST | `/api/developer/tests` | Unit test generator |
| POST | `/api/developer/readme` | README generator |
| POST | `/api/developer/translate` | Code translation |

### Document Intelligence
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/document/summary` | Smart summary |
| POST | `/api/document/ask` | Ask questions |
| POST | `/api/document/notes` | Study notes |
| POST | `/api/document/flashcards` | Flashcard generator |
| POST | `/api/document/quiz` | Quiz generator |
| POST | `/api/document/chat` | Document Chat (RAG) |

## Key Design Decisions

**Single AI helper:** All 19 AI features call `askGroqJson()` in `src/lib/groq.js`. Swapping AI providers (e.g. to OpenAI or Anthropic) only requires changing that one file and updating the API key.

**Lazy Groq client:** The Groq client is instantiated on first use, not at import time. This prevents a crash if the server starts before the `.env` is loaded.

**bcrypt passwords:** User passwords are hashed with bcrypt (10 rounds) before storage. Raw passwords are never saved.

**JWT auth:** Tokens are signed with `JWT_SECRET` and expire after 7 days. The `requireAuth` middleware verifies them on every protected route.

**Job Finder pipeline:** Adzuna and Jooble are queried in parallel, results are merged and deduplicated by title + company, then ranked by the AI against the user's resume.

**RAG-lite:** Document Chat chunks the document, scores chunks by keyword relevance to the question, retrieves the top 4, and sends only those to the AI. This avoids context-window limits and keeps costs low. A future upgrade would replace keyword scoring with real vector embeddings.

**DNS fallback:** `src/lib/db.js` catches SRV lookup failures and retries with `dns.setServers(['1.1.1.1', '8.8.8.8'])` before the second `mongoose.connect()` attempt. This handles networks where the local DNS resolver blocks MongoDB SRV records.

## Planned Upgrades

- Deployment to Render
- Production RAG with vector embeddings (Pinecone / Chroma)
- Additional job search sources for broader coverage
- Application tracker and company research features
- Rate limiting and request validation middleware