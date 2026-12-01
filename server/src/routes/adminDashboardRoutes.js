import { json, Router } from 'express';
import {
  createAdminPost,
  deleteAdminComment,
  deleteAdminPost,
  getAdminPost,
  listAdminPosts,
  updateAdminPost,
} from '../controllers/adminDashboardController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = Router();
const adminJson = json({ limit: '128kb' });

router.get('/posts', requireAdmin, listAdminPosts);
router.get('/posts/:id', requireAdmin, getAdminPost);
router.post('/posts', requireAdmin, adminJson, createAdminPost);
router.patch('/posts/:id', requireAdmin, adminJson, updateAdminPost);
router.delete('/posts/:id', requireAdmin, deleteAdminPost);
router.delete('/comments/:id', requireAdmin, deleteAdminComment);

export default router;
