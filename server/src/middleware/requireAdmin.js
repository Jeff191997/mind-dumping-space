import { adminCookieName, verifyAdminSession } from '../auth/adminSession.js';
import { Admin } from '../models/Admin.js';

function unauthorized(response) {
  return response.status(401).json({ error: 'Authentication required.' });
}

export async function requireAdmin(request, response, next) {
  const token = request.cookies?.[adminCookieName];
  if (typeof token !== 'string') return unauthorized(response);

  let id;
  try {
    id = verifyAdminSession(token);
  } catch {
    return unauthorized(response);
  }

  if (!id) return unauthorized(response);

  const admin = await Admin.findById(id).select('username').lean();
  if (!admin) return unauthorized(response);

  request.admin = admin;
  next();
}
