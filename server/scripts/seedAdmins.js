import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { Admin } from '../src/models/Admin.js';

function readAccounts() {
  const accounts = [1, 2, 3].map((slot) => {
    const usernameKey = `ADMIN_${slot}_USERNAME`;
    const passwordKey = `ADMIN_${slot}_PASSWORD`;
    const username = process.env[usernameKey]?.trim().toLowerCase() ?? '';
    const password = process.env[passwordKey] ?? '';

    if ([...username].length < 3 || [...username].length > 30) {
      throw new Error(`${usernameKey} must be 3–30 characters after trimming.`);
    }
    if ([...password].length < 12 || bcrypt.truncates(password)) {
      throw new Error(`${passwordKey} must be at least 12 characters and at most 72 UTF-8 bytes.`);
    }
    return { slot, username, password };
  });

  if (new Set(accounts.map(({ username }) => username)).size !== accounts.length) {
    throw new Error('The three admin usernames must be different.');
  }
  return accounts;
}

async function seedAdmins(accounts, updatePasswords) {
  await Admin.init();

  if (updatePasswords && await Admin.exists({
    username: { $in: accounts.map(({ username }) => username) },
    demoKey: { $exists: true },
  })) {
    throw new Error('Demo accounts cannot be given login passwords.');
  }

  for (const { slot, username, password } of accounts) {
    if (!updatePasswords && await Admin.exists({ username })) {
      console.log(`Admin ${slot} skipped (username already exists).`);
      continue;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const update = updatePasswords ? { $set: { passwordHash } } : { $setOnInsert: { passwordHash } };
    const result = await Admin.updateOne(
      { username, demoKey: { $exists: false } },
      update,
      { upsert: true, runValidators: true },
    );

    if (result.upsertedCount) {
      console.log(`Admin ${slot} created.`);
    } else if (updatePasswords) {
      console.log(`Admin ${slot} password updated.`);
    } else {
      console.log(`Admin ${slot} skipped (username already exists).`);
    }
  }
}

let writing = false;
try {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length === 1 && args[0] !== '--update-passwords')) {
    throw new Error('Usage: npm run seed:admins -- [--update-passwords]');
  }

  const accounts = readAccounts();
  await connectDB();
  writing = true;
  await seedAdmins(accounts, args[0] === '--update-passwords');
} catch (error) {
  console.error(writing ? 'Admin seeding failed. Check database access and use usernames distinct from demo accounts.' : error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
