import { json, Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  createComment,
  getPost,
  listComments,
  listPosts,
  listTags,
} from '../controllers/publicController.js';

const router = Router();

const commentLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many comments. Try again later.' },
});

function rejectQueryParams(request, response, next) {
  if (Object.keys(request.query).length > 0) {
    return response
      .status(400)
      .json({ error: 'This route does not accept query parameters.' });
  }
  next();
}

router.get('/posts', listPosts);
router.get('/tags', listTags);
router.get('/posts/:slug/comments', rejectQueryParams, listComments);
router.post(
  '/posts/:slug/comments',
  commentLimiter,
  rejectQueryParams,
  json({ limit: '10kb' }),
  createComment,
);
router.get('/posts/:slug', rejectQueryParams, getPost);

export default router;
