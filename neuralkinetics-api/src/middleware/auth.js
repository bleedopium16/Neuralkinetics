import jwt from 'jsonwebtoken';

/**
 * Protects a route: checks for a valid JWT in the Authorization header.
 * If valid, attaches the user's id to req.userId and continues.
 * If not, returns 401 Unauthorized.
 *
 * The token is sent by the frontend as:  Authorization: Bearer <token>
 */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Not logged in.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
}
