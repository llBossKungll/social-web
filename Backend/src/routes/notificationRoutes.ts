import express from 'express';
import { authenticateToken } from '../middlewares/authMiddleware';
import { getNotifications, markAsRead } from '../controllers/notificationController';

const router = express.Router();

router.use(authenticateToken);
router.get('/', getNotifications);
router.put('/:id/read', markAsRead);

export default router;
