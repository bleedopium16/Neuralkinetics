import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Create a signed token that proves who the user is (valid 7 days).
function makeToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

/* POST /api/auth/signup — create account, hash password, return token. */
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || name.trim().length < 2) return res.status(400).json({ error: 'Please enter your name.' });
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email.' });
    if (!password || password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ error: 'An account with this email already exists.' });

    // Hash the password — bcrypt turns it into an irreversible scrambled string.
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name: name.trim(), email, password: hash });

    const token = makeToken(user._id);
    return res.json({ token, user: { name: user.name, email: user.email } });
  } catch (err) {
    console.error('Signup error:', err.message);
    return res.status(500).json({ error: 'Could not create account.' });
  }
});

/* POST /api/auth/login — verify password, return token. */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() });
    if (!user) return res.status(401).json({ error: 'Incorrect email or password.' });

    // Compare the entered password against the stored hash.
    const match = await bcrypt.compare(password || '', user.password);
    if (!match) return res.status(401).json({ error: 'Incorrect email or password.' });

    const token = makeToken(user._id);
    return res.json({ token, user: { name: user.name, email: user.email } });
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ error: 'Could not log in.' });
  }
});

/* GET /api/auth/me — return the current user (used to restore session on refresh). */
router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId).select('name email');
  if (!user) return res.status(404).json({ error: 'User not found.' });
  return res.json({ user: { name: user.name, email: user.email } });
});

export default router;
