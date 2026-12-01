import { randomBytes } from 'node:crypto';
import { isObjectIdOrHexString } from 'mongoose';
import { Comment } from '../models/Comment.js';
import { Post, isYouTubeVideo, postCategories } from '../models/Post.js';

const summaryFields = 'title slug category tags coverImageUrl status createdAt';
const detailFields = `${summaryFields} content videoUrl updatedAt`;
const editableFields = ['title', 'content', 'category', 'tags', 'coverImageUrl', 'videoUrl', 'status'];

function summary(post) {
  return {
    id: post._id.toString(),
    title: post.title,
    slug: post.slug,
    category: post.category,
    tags: post.tags ?? [],
    coverImageUrl: post.coverImageUrl ?? null,
    status: post.status,
    createdAt: post.createdAt,
  };
}

function detail(post) {
  return { ...summary(post), content: post.content, videoUrl: post.videoUrl ?? null, updatedAt: post.updatedAt };
}

function isHttpsUrl(value) {
  const url = URL.parse(value);
  return /^https:\/\//i.test(value) && url?.protocol === 'https:' && !url.username && !url.password;
}

function validatePost(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Send a post as a JSON object.' };
  }
  const fields = editableFields.filter((key) => Object.hasOwn(body, key));
  if (partial && fields.length === 0) return { error: 'Provide at least one editable field.' };
  if (!partial && !['title', 'content', 'category'].every((key) => fields.includes(key))) {
    return { error: 'Title, content, and category are required.' };
  }

  const values = {};
  for (const field of fields) {
    const input = body[field];
    if (field === 'tags') {
      if (!Array.isArray(input) || input.length > 5 || input.some((tag) => typeof tag !== 'string')) {
        return { error: 'Use up to five tags as strings.' };
      }
      values.tags = input.map((tag) => tag.trim().toLowerCase());
      if (values.tags.some((tag) => tag.length < 1 || tag.length > 30)) {
        return { error: 'Each tag must be 1–30 characters.' };
      }
      continue;
    }
    if (typeof input !== 'string') return { error: `${field} must be a string.` };
    values[field] = field === 'content' ? input : input.trim();
  }

  const { title, content, category, status, coverImageUrl, videoUrl } = values;
  if (title !== undefined && (!title || title.length > 150)) return { error: 'Title must be 1–150 characters.' };
  if (content !== undefined && (!content.trim() || content.length > 20000)) return { error: 'Content must be 1–20,000 characters.' };
  if (category !== undefined && !postCategories.includes(category)) return { error: 'Choose a valid category.' };
  if (status !== undefined && !['draft', 'published'].includes(status)) return { error: 'Status must be draft or published.' };
  if (coverImageUrl && (coverImageUrl.length > 500 || !isHttpsUrl(coverImageUrl))) {
    return { error: 'Cover image URL must use HTTPS and be at most 500 characters.' };
  }
  if (videoUrl && !isYouTubeVideo(videoUrl)) return { error: 'Use a valid YouTube video URL.' };
  return { values };
}

function slugBase(title) {
  return title.normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `post-${randomBytes(4).toString('hex')}`;
}

function invalidId(response) {
  return response.status(400).json({ error: 'Invalid ID.' });
}

function missingPost(response) {
  return response.status(404).json({ error: 'Post not found.' });
}

export async function listAdminPosts(_request, response) {
  const posts = await Post.find().select(summaryFields).sort({ createdAt: -1, _id: -1 }).lean();
  return response.json(posts.map(summary));
}

export async function getAdminPost(request, response) {
  const { id } = request.params;
  if (!isObjectIdOrHexString(id)) return invalidId(response);

  const post = await Post.findById(id).select(detailFields).lean();
  return post ? response.json(detail(post)) : missingPost(response);
}

export async function createAdminPost(request, response) {
  const { error, values } = validatePost(request.body);
  if (error) return response.status(400).json({ error });

  const base = slugBase(values.title);
  await Post.init();
  for (let suffix = 1; ; suffix += 1) {
    const slug = suffix === 1 ? base : `${base}-${suffix}`;
    try {
      const post = await Post.create({ ...values, slug, author: request.admin._id });
      return response.status(201).json(detail(post));
    } catch (error) {
      if (error.code !== 11000 || !error.keyPattern?.slug) throw error;
    }
  }
}

export async function updateAdminPost(request, response) {
  const { id } = request.params;
  if (!isObjectIdOrHexString(id)) return invalidId(response);
  const { error, values } = validatePost(request.body, true);
  if (error) return response.status(400).json({ error });

  const post = await Post.findByIdAndUpdate(id, { $set: values }, {
    returnDocument: 'after',
    runValidators: true,
  }).select(detailFields).lean();
  return post ? response.json(detail(post)) : missingPost(response);
}

async function deletePostAndComments(id, session = null) {
  if (!(await Post.exists({ _id: id }).session(session))) return false;

  await Comment.deleteMany({ post: id }, { session });
  const result = await Post.deleteOne({ _id: id }, { session });
  return result.deletedCount === 1;
}

export async function deleteAdminPost(request, response) {
  const { id } = request.params;
  if (!isObjectIdOrHexString(id)) return invalidId(response);

  const topology = await Post.db.db.admin().command({ hello: 1 });
  const supportsTransactions = topology.setName || topology.msg === 'isdbgrid';
  const deleted = supportsTransactions
    ? await Post.db.transaction((session) => deletePostAndComments(id, session))
    : await deletePostAndComments(id);
  // Catch late inserts and let a retry finish cleaning up an already-deleted post.
  await Comment.deleteMany({ post: id });
  if (!deleted) return missingPost(response);
  return response.status(204).end();
}

export async function deleteAdminComment(request, response) {
  const { id } = request.params;
  if (!isObjectIdOrHexString(id)) return invalidId(response);

  const result = await Comment.deleteOne({ _id: id });
  return result.deletedCount === 1
    ? response.status(204).end()
    : response.status(404).json({ error: 'Comment not found.' });
}
