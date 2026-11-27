import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { Admin } from '../src/models/Admin.js';
import { Comment } from '../src/models/Comment.js';
import { Post } from '../src/models/Post.js';

const runId = randomUUID();
const admin = new Admin({
  username: ` Smoke-${runId} `,
  passwordHash: 'synthetic-smoke-test-hash',
});
const post = new Post({
  title: 'Model smoke test',
  slug: `smoke-${runId}`,
  content: 'Temporary model smoke test post.',
  category: 'Ideas',
  tags: [' Smoke Test '],
  status: 'published',
  author: admin._id,
});
const comment = new Comment({
  post: post._id,
  name: 'Anonymous Fox',
  message: 'Temporary model smoke test comment.',
});

let connected = false;
let step = 'index initialization';

try {
  await connectDB();
  connected = true;
  await Promise.all([Admin.init(), Post.init(), Comment.init()]);

  step = 'saving fixtures';
  await admin.save();
  await post.save();
  await comment.save();

  step = 'reading populated relationships';
  const result = await Comment.findById(comment._id)
    .populate({ path: 'post', populate: { path: 'author' } });

  assert.equal(result?.message, comment.message);
  assert.equal(result.post?.slug, post.slug);
  assert.equal(result.post.status, 'published');
  assert.deepEqual([...result.post.tags], ['smoke test']);
  assert.equal(result.post.author?.username, `smoke-${runId}`);
  assert.equal(result.post.author.passwordHash, undefined);
} catch (error) {
  console.error(connected ? `Model smoke test failed during ${step}.` : error.message);
  process.exitCode = 1;
} finally {
  if (connected) {
    const cleanup = await Promise.allSettled([
      Comment.deleteOne({ _id: comment._id, post: post._id }).exec(),
      Post.deleteOne({ _id: post._id, slug: post.slug }).exec(),
      Admin.deleteOne({ _id: admin._id, username: admin.username }).exec(),
    ]);
    if (cleanup.some((result) => result.status === 'rejected')) {
      console.error(`Model smoke test could not complete cleanup for run ${runId}.`);
      process.exitCode = 1;
    }
  }

  try {
    await mongoose.disconnect();
  } catch {
    console.error('Model smoke test could not close the MongoDB connection.');
    process.exitCode = 1;
  }
}

if (!process.exitCode) {
  console.log('Model smoke test passed. Admin, published post, and comment linked and cleaned up.');
}
