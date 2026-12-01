import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { clearAdminSession, setAdminSession } from '../auth/adminSession.js';
import { Admin } from '../models/Admin.js';

const bcryptHash = /^\$2[aby]\$(?:0[4-9]|[12]\d|3[01])\$[./A-Za-z0-9]{53}$/;
let dummyHashPromise;

function adminResponse(admin) {
  return { id: admin._id.toString(), username: admin.username };
}

export async function login(request, response) {
  const { username, password } = request.body ?? {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return response.status(400).json({ error: 'Username and password must be strings.' });
  }

  const admin = await Admin.findOne({
    username: username.trim().toLowerCase(),
    demoKey: { $exists: false },
  }).select('username +passwordHash').lean();

  // Initialize the dummy hash once, regardless of which username arrives first.
  dummyHashPromise ??= bcrypt.hash(randomBytes(32).toString('hex'), 12);
  const dummyHash = await dummyHashPromise;
  const hasHash = bcryptHash.test(admin?.passwordHash ?? '');
  const matches = await bcrypt.compare(password, hasHash ? admin.passwordHash : dummyHash);

  if (!hasHash || !matches || bcrypt.truncates(password)) {
    return response.status(401).json({ error: 'Invalid username or password.' });
  }

  const profile = adminResponse(admin);
  setAdminSession(response, profile.id);
  return response.status(200).json(profile);
}

export function me(request, response) {
  return response.json(adminResponse(request.admin));
}

export function logout(_request, response) {
  clearAdminSession(response);
  return response.status(204).end();
}
