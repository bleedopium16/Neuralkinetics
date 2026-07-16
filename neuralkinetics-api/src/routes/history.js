import express from 'express';
import History from '../models/History.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// All history routes require login.
router.use(requireAuth);

/* GET /api/history — the current user's saved runs, newest first. */
router.get('/', async (req, res) => {
  const entries = await History.find({ user: req.userId })
    .sort({ createdAt: -1 })
    .limit(100);
  return res.json({ entries });
});

/* POST /api/history — save a new run for the current user. */
router.post('/', async (req, res) => {
  try {
    const { workspaceId, featureId, featureLabel, result } = req.body;
    const entry = await History.create({
      user: req.userId, workspaceId, featureId, featureLabel, result,
    });
    return res.json({ entry });
  } catch (err) {
    console.error('History save error:', err.message);
    return res.status(500).json({ error: 'Could not save history.' });
  }
});

/* DELETE /api/history — clear all of the current user's history. */
router.delete('/', async (req, res) => {
  await History.deleteMany({ user: req.userId });
  return res.json({ ok: true });
});

export default router;
