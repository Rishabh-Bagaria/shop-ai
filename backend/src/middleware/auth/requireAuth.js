import { env } from '../../config/env.js';
import { verifyAuthToken } from '../../utils/auth/jwt.js';

export function requireAuth(req, res, next) {
  const token = req.cookies?.[env.authCookieName];

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = verifyAuthToken(token);
    req.user = {
      id: payload.sub,
      username: payload.username
    };
    return next();
  } catch {
    return res.status(401).json({ error: 'Authentication required' });
  }
}
