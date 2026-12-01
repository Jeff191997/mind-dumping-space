import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { Admin } from '../src/models/Admin.js';
import { Comment } from '../src/models/Comment.js';
import { Post } from '../src/models/Post.js';

const demoPosts = [
  {
    title: 'A one-minute reset',
    slug: 'demo-one-minute-reset',
    category: 'Useful',
    tags: ['habits', 'reset'],
    content: 'Before opening another tab, close the ones you finished with. Write down the one task you want to return to.',
  },
  {
    title: 'A packing list that survives the trip',
    slug: 'demo-packing-list',
    category: 'Useful',
    tags: ['habits', 'travel'],
    content: 'Keep a reusable list in three parts: what you carry, what you wear, and what you grab on the way out.',
  },
  {
    title: 'The five-line idea journal',
    slug: 'demo-idea-journal',
    category: 'Ideas',
    tags: ['writing', 'habits'],
    content: 'Give each idea five lines: a title, the problem, the audience, the smallest experiment, and one question.',
  },
  {
    title: 'What a short animation can teach',
    slug: 'demo-animation-notes',
    category: 'Ideas',
    tags: ['video', 'creative'],
    content: 'Watch a short animation and note how much of the story is told before a character speaks.',
    videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
  },
  {
    title: 'There are too many tabs',
    slug: 'demo-too-many-tabs',
    category: 'Vent',
    tags: ['work', 'reset'],
    content: 'I opened a tab to look up one thing and somehow ended the afternoon with a collection of things I never read.',
  },
  {
    title: 'Can this meeting be a note?',
    slug: 'demo-meeting-note',
    category: 'Vent',
    tags: ['work', 'writing'],
    content: 'If the whole agenda fits on one sticky note, I would happily read the note first.',
  },
  {
    title: 'A walk around the block',
    slug: 'demo-walk-around-the-block',
    category: 'Life',
    tags: ['reset', 'outdoors'],
    content: 'Ten minutes outside gave me a new answer to a question I had been staring at all morning.',
  },
  {
    title: 'An unfinished Sunday list',
    slug: 'demo-sunday-draft',
    category: 'Life',
    tags: ['draft-only'],
    content: 'An unfinished idea for next Sunday.',
    status: 'draft',
  },
];

const demoComments = [
  { key: 'reset-first', slug: 'demo-one-minute-reset', name: 'Curious Otter', message: 'Writing down the next task helped me switch back later.' },
  { key: 'reset-second', slug: 'demo-one-minute-reset', name: 'Quiet Fox', message: 'I tried this before lunch and came back to a much clearer desk.' },
  { key: 'walk-first', slug: 'demo-walk-around-the-block', name: 'Maple Bird', message: 'A walk on a familiar route can still turn up something new.' },
];

function ensureDemoDocument(Model, key, fields) {
  return Model.findOneAndUpdate(
    { demoKey: `mind-dumping-demo:${key}` },
    { $setOnInsert: fields },
    { upsert: true, returnDocument: 'after', runValidators: true, timestamps: false },
  ).select('_id').lean();
}

async function seedDemo() {
  await Promise.all([Admin.init(), Post.init(), Comment.init()]);

  const admin = await ensureDemoDocument(Admin, 'admin', {
    username: 'demo-fixture-author',
    passwordHash: `!disabled:${randomBytes(32).toString('hex')}`,
  });

  const now = Date.now();
  const postIds = new Map();
  for (const [index, post] of demoPosts.entries()) {
    const createdAt = new Date(now - (index + 1) * 86_400_000);
    const saved = await ensureDemoDocument(Post, post.slug, {
      status: 'published',
      ...post,
      author: admin._id,
      createdAt,
      updatedAt: createdAt,
    });
    postIds.set(post.slug, saved._id);
  }

  for (const [index, { key, slug, name, message }] of demoComments.entries()) {
    await ensureDemoDocument(Comment, key, {
      post: postIds.get(slug),
      name,
      message,
      createdAt: new Date(now + index),
    });
  }

  console.log(`Demo data ready. ${demoPosts.length} posts and ${demoComments.length} comments.`);
}

async function resetDemo() {
  const filter = { demoKey: /^mind-dumping-demo:/ };
  const comments = await Comment.deleteMany(filter);
  const posts = await Post.deleteMany(filter);
  const admins = await Admin.deleteMany(filter);
  console.log(`Removed ${posts.deletedCount} demo posts, ${comments.deletedCount} demo comments, and ${admins.deletedCount} demo admins.`);
}

const args = process.argv.slice(2);
const flags = new Set(args);
if (flags.size !== args.length || args.some((arg) => arg !== '--reset' && arg !== '--force')) {
  console.error('Usage: npm run seed:demo -- [--reset] [--force]');
  process.exitCode = 1;
} else if (process.env.NODE_ENV === 'production' && !flags.has('--force')) {
  console.error('Demo data is blocked in production. Pass --force to seed or reset it explicitly.');
  process.exitCode = 1;
} else {
  let connected = false;
  try {
    await connectDB();
    connected = true;
    if (flags.has('--reset')) {
      await resetDemo();
    } else {
      await seedDemo();
    }
  } catch (error) {
    console.error(connected ? 'Demo data operation failed. Check database permissions and uniqueness constraints.' : error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
