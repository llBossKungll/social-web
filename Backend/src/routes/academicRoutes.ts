import express, { Response } from 'express';
import pool from '../config/db';
import { authenticateToken, AuthRequest } from '../middlewares/authMiddleware';
import { authorizeRoles } from '../middlewares/roleMiddleware';

const router = express.Router();

router.use(authenticateToken);

// Teacher & Admin: Department Stats (Academic)
router.get('/stats', authorizeRoles(3, 2), async (req: AuthRequest, res: Response) => {
    try {
        const result = await pool.query(`
            SELECT d.name as department, 
                   COUNT(u.id) as student_count,
                   AVG(ar.gpa)::numeric(3,2) as average_gpa
            FROM departments d 
            LEFT JOIN users u ON u.department_id = d.id AND u.role_id = 1
            LEFT JOIN academic_records ar ON ar.user_id = u.id
            GROUP BY d.name
        `);
        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
