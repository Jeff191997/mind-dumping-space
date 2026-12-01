import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/env.js';

export const adminCookieName = 'admin_session';
const algorithm = 'HS256';
const sessionSeconds = 8 * 60 * 60;

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  };
}

export function setAdminSession(response, adminId) {
  const token = jwt.sign({ sub: adminId }, getJwtSecret(), {
    algorithm,
    expiresIn: sessionSeconds,
  });
  response.cookie(adminCookieName, token, {
    ...cookieOptions(),
    maxAge: sessionSeconds * 1000,
  });
}

export function clearAdminSession(response) {
  response.clearCookie(adminCookieName, cookieOptions());
}

export function verifyAdminSession(token) {
  const payload = jwt.verify(token, getJwtSecret(), { algorithms: [algorithm] });
  if (!Number.isInteger(payload?.exp) || typeof payload?.sub !== 'string') {
    return null;
  }
  return /^[a-f0-9]{24}$/i.test(payload.sub) ? payload.sub : null;
}
