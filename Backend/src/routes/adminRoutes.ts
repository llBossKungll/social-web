import express, { Response } from 'express';
import bcrypt from 'bcrypt';
import pool from '../config/db';
import { authenticateToken, AuthRequest } from '../middlewares/authMiddleware';
import { authorizeRoles } from '../middlewares/roleMiddleware';

const router = express.Router();

router.use(authenticateToken);
// Apply admin authorization to the entire router EXCEPT endpoints that allow teachers
// Wait, we have one endpoint that allows (3, 2). I'll keep authorizeRoles on individual routes.

// Get System Statistics (Admin Only)
router.get('/stats', authorizeRoles(3), async (req: AuthRequest, res: Response) => {
    try {
        const userStats = await pool.query(`
            SELECT 
                COUNT(*) as total_users,
                COUNT(CASE WHEN role_id = 1 THEN 1 END) as students,
                COUNT(CASE WHEN role_id = 2 THEN 1 END) as teachers,
                COUNT(CASE WHEN role_id = 3 THEN 1 END) as admins
            FROM users
        `);

        const postStats = await pool.query(`
            SELECT 
                COUNT(*) as total_posts,
                COUNT(CASE WHEN post_type = 'general' THEN 1 END) as general_posts,
                COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as posts_last_7_days
            FROM posts
        `);

        const deptStats = await pool.query(`
            SELECT 
                d.name as department,
                COUNT(u.id) as user_count
            FROM departments d
            LEFT JOIN users u ON d.id = u.department_id
            GROUP BY d.id, d.name
            ORDER BY user_count DESC
        `);

        const chatStats = await pool.query(`
            SELECT 
                COUNT(*) as total_rooms,
                COUNT(CASE WHEN type = 'college' THEN 1 END) as college_rooms,
                COUNT(CASE WHEN type = 'department' THEN 1 END) as department_rooms,
                COUNT(CASE WHEN type = 'private' THEN 1 END) as private_rooms
            FROM chat_rooms
        `);

        const notifStats = await pool.query(`
            SELECT 
                COUNT(*) as total_notifications,
                COUNT(CASE WHEN is_read = false THEN 1 END) as unread_notifications
            FROM notifications
        `);

        const recentActivity = await pool.query(`
            SELECT 
                category,
                COUNT(*) as count
            FROM audit_logs
            WHERE timestamp >= CURRENT_TIMESTAMP - INTERVAL '24 hours'
            GROUP BY category
            ORDER BY count DESC
        `);

        res.json({
            users: userStats.rows[0],
            posts: postStats.rows[0],
            departments: deptStats.rows,
            chat: chatStats.rows[0],
            notifications: notifStats.rows[0],
            recentActivity: recentActivity.rows
        });
    } catch (err: any) {
        console.error('Error fetching admin stats:', err.message);
        res.status(500).json({ error: 'Failed to fetch system statistics' });
    }
});

// Audit Logs (Categorized)
router.get('/audit-logs', authorizeRoles(3), async (req: AuthRequest, res: Response) => {
    const { category } = req.query;
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;
        const offset = (page - 1) * limit;

        let query = 'SELECT al.*, u.username FROM audit_logs al LEFT JOIN users u ON al.user_id = u.id ';
        const params: any[] = [];
        if (category && category !== 'all') {
            query += 'WHERE category = $1 ';
            params.push(category);
        }
        query += `ORDER BY timestamp DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
        params.push(limit, offset);

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// Get All Users (Admin Only)
router.get('/users', authorizeRoles(3), async (req: AuthRequest, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;
        const offset = (page - 1) * limit;

        const result = await pool.query(`
            SELECT u.id, u.username, u.email, u.role_id, r.role_name, u.department_id, d.name as department_name, u.profile_image_url, u.created_at, u.is_deleted, u.deleted_at
            FROM users u
            LEFT JOIN roles r ON u.role_id = r.id
            LEFT JOIN departments d ON u.department_id = d.id
            ORDER BY u.is_deleted ASC, u.id ASC
            LIMIT $1 OFFSET $2
        `, [limit, offset]);
        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// Admin: Get All Posts (including from deleted users)
router.get('/posts', authorizeRoles(3), async (req: AuthRequest, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;
        const offset = (page - 1) * limit;

        const result = await pool.query(`
            SELECT p.*, 
                   u.username, 
                   u.profile_image_url, 
                   u.role_id, 
                   u.is_deleted as author_is_deleted,
                   u.deleted_at as author_deleted_at,
                   d.name as department_name
            FROM posts p 
            JOIN users u ON p.author_id = u.id 
            LEFT JOIN departments d ON u.department_id = d.id
            ORDER BY p.created_at DESC
            LIMIT $1 OFFSET $2
        `, [limit, offset]);
        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// Admin: Update Any User Profile
router.put('/users/:id', authorizeRoles(3), async (req: AuthRequest, res: Response) => {
    const targetUserId = req.params.id;
    const adminId = req.user?.userId;
    const { username, email, department_id, role_id, newPassword } = req.body;

    try {
        let passwordUpdateClause = '';
        const queryParams: any[] = [username, email, department_id, role_id, targetUserId];

        if (newPassword && newPassword.trim() !== '') {
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
            passwordUpdateClause = ', password_hash = $6';
            queryParams.push(hashedPassword);
        }

        const result = await pool.query(
            `UPDATE users 
             SET username = COALESCE($1, username), 
                 email = COALESCE($2, email), 
                 department_id = COALESCE($3, department_id),
                 role_id = COALESCE($4, role_id)
                 ${passwordUpdateClause}
             WHERE id = $5 
             RETURNING id, username, email, role_id, department_id`,
            queryParams
        );

        if (result.rowCount === 0) return res.status(404).json({ message: 'User not found' });

        const fields = Object.keys(req.body).filter(k => k !== 'newPassword');
        if (newPassword) fields.push('password');

        await pool.query(
            'INSERT INTO audit_logs (action, user_id, details, category) VALUES ($1, $2, $3, $4)',
            ['ADMIN_USER_UPDATE', adminId, `Admin updated user ID ${targetUserId}. Fields: ${fields.join(', ')}`, 'ADMIN']
        );

        res.json({ message: 'User updated successfully by admin', user: result.rows[0] });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// Admin: Delete User (Soft Delete)
router.delete('/users/:id', authorizeRoles(3), async (req: AuthRequest, res: Response) => {
    const targetUserId = req.params.id;
    const adminId = req.user?.userId;

    try {
        // Soft delete: mark as deleted instead of removing
        const result = await pool.query(
            'UPDATE users SET is_deleted = true, deleted_at = CURRENT_TIMESTAMP WHERE id = $1 AND is_deleted = false RETURNING username',
            [targetUserId]
        );

        if (result.rowCount === 0) return res.status(404).json({ message: 'User not found or already deleted' });

        await pool.query(
            "INSERT INTO audit_logs (action, user_id, details, category) VALUES ($1, $2, $3, 'ADMIN')",
            ['ADMIN_USER_DELETE', adminId, `Admin soft-deleted user ID ${targetUserId} (${result.rows[0].username})`]
        );

        res.json({ message: 'User deleted successfully' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
