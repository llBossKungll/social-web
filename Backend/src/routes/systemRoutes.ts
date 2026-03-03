import express from 'express';
import { getDepartments } from '../controllers/authController';

const router = express.Router();
router.get('/departments', getDepartments);
export default router;
