import { env } from '../../config/env.js';
import { verifyAuthToken } from '../../utils/auth/jwt.js';

export function attachAuthUser(req, res, next) {
  const token = req.cookies?.[env.authCookieName];
  if (!token) return next();

  try {
    const payload = verifyAuthToken(token);
    req.user = {
      id: payload.sub,
      username: payload.username
    };
  } catch {
    req.user = null;
  }

  return next();
}
