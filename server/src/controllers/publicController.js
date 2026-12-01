import { randomInt } from 'node:crypto';
import { Comment } from '../models/Comment.js';
import { Post, postCategories } from '../models/Post.js';

const summaryFields = 'title slug category tags coverImageUrl createdAt';

function postSummary(post) {
  return {
    id: post._id.toString(),
    title: post.title,
    slug: post.slug,
    category: post.category,
    tags: post.tags ?? [],
    coverImageUrl: post.coverImageUrl ?? null,
    createdAt: post.createdAt,
  };
}

export async function listPosts(request, response) {
  const query = request.query;
  const { category, tag } = query;

  if (Object.keys(query).some((key) => key !== 'category' && key !== 'tag')) {
    return response
      .status(400)
      .json({ error: 'Only category and tag filters are allowed.' });
  }
  if (category !== undefined && !postCategories.includes(category)) {
    return response
      .status(400)
      .json({ error: 'Category must be Useful, Ideas, Vent, or Life.' });
  }
  if (
    tag !== undefined &&
    (typeof tag !== 'string' || tag.length > 30 || !tag.trim())
  ) {
    return response
      .status(400)
      .json({ error: 'Tag must be a string of 1 to 30 characters.' });
  }

  const filter = { status: 'published' };
  if (category !== undefined) filter.category = category;
  if (tag !== undefined) filter.tags = tag.trim().toLowerCase();

  const posts = await Post.find(filter)
    .select(summaryFields)
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();
  return response.json(posts.map(postSummary));
}

export async function listTags(request, response) {
  const { category } = request.query;
  if (
    Object.keys(request.query).length !== 1 ||
    !postCategories.includes(category)
  ) {
    return response
      .status(400)
      .json({
        error: 'A single category of Useful, Ideas, Vent, or Life is required.',
      });
  }

  const tags = await Post.distinct('tags', { category, status: 'published' });
  return response.json(tags.sort());
}

export async function getPost(request, response) {
  const post = await Post.findOne({
    slug: request.params.slug,
    status: 'published',
  })
    .select(`${summaryFields} content videoUrl`)
    .lean();
  if (!post) {
    return response.status(404).json({ error: 'Post not found.' });
  }

  return response.json({
    ...postSummary(post),
    content: post.content,
    videoUrl: post.videoUrl ?? null,
  });
}

async function findPublishedPostId(slug) {
  return Post.findOne({ slug, status: 'published' }).select('_id').lean();
}

function commentResponse({ _id, name, message, createdAt }) {
  return { id: _id.toString(), name: name ?? null, message, createdAt };
}

export async function listComments(request, response) {
  const post = await findPublishedPostId(request.params.slug);
  if (!post) {
    return response.status(404).json({ error: 'Post not found.' });
  }

  const comments = await Comment.find({ post: post._id })
    .select('name message createdAt')
    .sort({ createdAt: 1, _id: 1 })
    .lean();
  return response.json(comments.map(commentResponse));
}

const nameAdjectives = ['Bright', 'Curious', 'Gentle', 'Quiet'];
const nameAnimals = ['Fox', 'Otter', 'Owl', 'Rabbit'];

export async function createComment(request, response) {
  const invalidBody = { error: 'Invalid comment.' };
  const body = request.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return response.status(400).json(invalidBody);
  }

  const { name = '', message, website = '' } = body;
  if (typeof name !== 'string' || typeof message !== 'string' || website !== '') {
    return response.status(400).json(invalidBody);
  }

  const trimmedName = name.trim();
  const trimmedMessage = message.trim();
  if (
    trimmedName.length > 50 ||
    ['admin', 'owner'].includes(trimmedName.toLowerCase()) ||
    trimmedMessage.length === 0 ||
    trimmedMessage.length > 1000
  ) {
    return response.status(400).json(invalidBody);
  }

  const post = await findPublishedPostId(request.params.slug);
  if (!post) {
    return response.status(404).json({ error: 'Post not found.' });
  }

  const comment = await Comment.create({
    post: post._id,
    name: trimmedName || `Anonymous ${nameAdjectives[randomInt(nameAdjectives.length)]} ${nameAnimals[randomInt(nameAnimals.length)]}`,
    message: trimmedMessage,
  });
  // A post can be deleted while the public request is saving its comment.
  if (!(await Post.exists({ _id: post._id }))) {
    await Comment.deleteOne({ _id: comment._id });
    return response.status(404).json({ error: 'Post not found.' });
  }
  return response.status(201).json(commentResponse(comment));
}
