import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './lib/db.js';
import resumeRouter from './routes/resume.js';
import developerRouter from './routes/developer.js';
import documentRouter from './routes/document.js';
import authRouter from './routes/auth.js';
import historyRouter from './routes/history.js';
import favoritesRouter from './routes/favorites.js';

dotenv.config();

connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Allow the frontend (Vite dev server, or your deployed site) to call this API.
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(cors({ origin: allowedOrigins }));

// Resume text can be large-ish, so raise the JSON body limit.
app.use(express.json({ limit: '2mb' }));

// Simple health check — visit http://localhost:5000/ to confirm it's alive.
app.get('/', (_req, res) => {
  res.json({ status: 'NeuralKinetics API is running.' });
});

// Resume Intelligence routes live under /api/resume
app.use('/api/resume', resumeRouter);
app.use('/api/developer', developerRouter);
app.use('/api/document', documentRouter);
app.use('/api/auth', authRouter);
app.use('/api/history', historyRouter);
app.use('/api/favorites', favoritesRouter);

app.listen(PORT, () => {
  console.log(`NeuralKinetics API listening on http://localhost:${PORT}`);
});
