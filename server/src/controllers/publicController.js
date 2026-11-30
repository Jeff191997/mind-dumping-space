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

export async function listComments(request, response) {
  const post = await Post.findOne({
    slug: request.params.slug,
    status: 'published',
  })
    .select('_id')
    .lean();
  if (!post) {
    return response.status(404).json({ error: 'Post not found.' });
  }

  const comments = await Comment.find({ post: post._id })
    .select('name message createdAt')
    .sort({ createdAt: 1, _id: 1 })
    .lean();
  return response.json(
    comments.map(({ _id, name, message, createdAt }) => ({
      id: _id.toString(),
      name: name ?? null,
      message,
      createdAt,
    })),
  );
}
