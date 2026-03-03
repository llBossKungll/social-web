import express from 'express';
import { authenticateToken } from '../middlewares/authMiddleware';
import { searchOverview } from '../controllers/searchController';

const router = express.Router();

router.get('/', authenticateToken, searchOverview);

export default router;
