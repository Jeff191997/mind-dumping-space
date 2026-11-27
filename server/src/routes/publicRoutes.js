import { Router } from 'express';
import { getPost, listComments, listPosts, listTags } from '../controllers/publicController.js';

const router = Router();

function rejectQueryParams(request, response, next) {
  if (Object.keys(request.query).length > 0) {
    return response.status(400).json({ error: 'This route does not accept query parameters.' });
  }
  next();
}

router.get('/posts', listPosts);
router.get('/tags', listTags);
router.get('/posts/:slug/comments', rejectQueryParams, listComments);
router.get('/posts/:slug', rejectQueryParams, getPost);

export default router;
