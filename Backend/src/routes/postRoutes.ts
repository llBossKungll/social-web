import express from 'express';
import { authenticateToken } from '../middlewares/authMiddleware';
import { uploadPost } from '../config/multerConfig';
import { createPost, getAllPosts, updatePost, deletePost } from '../controllers/postController';

const router = express.Router();

router.use(authenticateToken);

router.post('/', uploadPost.single('media'), createPost);
router.get('/', getAllPosts);
router.put('/:id', updatePost);
router.delete('/:id', deletePost);

export default router;
