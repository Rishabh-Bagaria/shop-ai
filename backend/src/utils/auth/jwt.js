import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';

const JWT_DURATION_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000
};

function parseExpiresToMs(expiresIn) {
  if (!expiresIn) return 7 * 24 * 60 * 60 * 1000;

  if (typeof expiresIn === 'number') {
    return expiresIn * 1000;
  }

  const match = String(expiresIn)
    .trim()
    .match(/^(\d+)([smhd])$/i);

  if (!match) {
    return 7 * 24 * 60 * 60 * 1000;
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();

  return value * JWT_DURATION_MS[unit];
}

export function signAuthToken({ userId, username }) {
  return jwt.sign(
    {
      sub: userId,
      username
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn
    }
  );
}

export function verifyAuthToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    path: '/',
    maxAge: parseExpiresToMs(env.jwtExpiresIn)
  };
}
