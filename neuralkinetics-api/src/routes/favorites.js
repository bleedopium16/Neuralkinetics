import express from 'express';
import Favorite from '../models/Favorite.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

/* GET /api/favorites — the user's pinned results, newest first. */
router.get('/', async (req, res) => {
  const favorites = await Favorite.find({ user: req.userId }).sort({ createdAt: -1 }).limit(100);
  return res.json({ favorites });
});

/* POST /api/favorites — pin a result. */
router.post('/', async (req, res) => {
  try {
    const { workspaceId, featureId, featureLabel, result } = req.body;
    const fav = await Favorite.create({ user: req.userId, workspaceId, featureId, featureLabel, result });
    return res.json({ favorite: fav });
  } catch (err) {
    console.error('Favorite save error:', err.message);
    return res.status(500).json({ error: 'Could not save favorite.' });
  }
});

/* DELETE /api/favorites/:id — unpin one. */
router.delete('/:id', async (req, res) => {
  await Favorite.deleteOne({ _id: req.params.id, user: req.userId });
  return res.json({ ok: true });
});

export default router;
