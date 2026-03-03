import { env } from '../../config/env.js';
import { getAuthCookieOptions, signAuthToken } from '../../utils/auth/jwt.js';
import { getUserByIdOrThrow, signin, signup } from './auth.service.js';
import { validateAuthPayload } from './auth.schema.js';

function setAuthCookie(res, user) {
  const token = signAuthToken({ userId: user.id, username: user.username });
  res.cookie(env.authCookieName, token, getAuthCookieOptions());
}

export async function postSignup(req, res) {
  const payload = validateAuthPayload(req.body);
  const user = await signup(payload);
  setAuthCookie(res, user);
  res.status(201).json({ user });
}

export async function postSignin(req, res) {
  const payload = validateAuthPayload(req.body);
  const user = await signin(payload);
  setAuthCookie(res, user);
  res.json({ user });
}

export async function postSignout(req, res) {
  res.clearCookie(env.authCookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    path: '/'
  });

  res.json({ ok: true });
}

export async function getMe(req, res) {
  const user = await getUserByIdOrThrow(req.user.id);
  res.json({ user });
}
