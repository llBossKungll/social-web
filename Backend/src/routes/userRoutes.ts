import express, { Response } from 'express';
import bcrypt from 'bcrypt';
import pool from '../config/db';
import { authenticateToken, AuthRequest } from '../middlewares/authMiddleware';
import { uploadProfile } from '../config/multerConfig';

const router = express.Router();

router.use(authenticateToken);

// Get Profile Info
router.get('/profile', async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;

        const result = await pool.query(
            `SELECT u.id, u.username, u.email, u.role_id, u.profile_image_url, u.department_id, d.name as department_name 
             FROM users u 
             LEFT JOIN departments d ON u.department_id = d.id 
             WHERE u.id = $1`,
            [userId]
        );

        res.json(result.rows[0]);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// Update Profile Info (Atomic: Data + Image)
router.put('/profile', uploadProfile.single('avatar'), async (req: AuthRequest, res: Response) => {
    const { username, email, password, department_id } = req.body;
    const userId = req.user?.userId;
    const userRole = req.user?.roleId;
    const file = req.file;

    try {
        const currentRes = await pool.query('SELECT username, email, department_id, profile_image_url FROM users WHERE id = $1', [userId]);
        const currentUser = currentRes.rows[0];

        let finalDeptId = currentUser.department_id;
        if (department_id !== undefined && department_id.toString() !== currentUser.department_id?.toString()) {
            if (userRole === 3) {
                finalDeptId = department_id;
            } else {
                console.log(`User ${userId} attempted to change department without permission.`);
            }
        }

        let avatarUrl = currentUser.profile_image_url;
        if (file) {
            avatarUrl = `/uploads/profileImage/${file.filename}`;
        }

        let passwordUpdateClause = '';
        const queryParams = [
            username || currentUser.username,
            email || currentUser.email,
            finalDeptId,
            avatarUrl,
            userId
        ];

        if (password && password.trim() !== '') {
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);
            passwordUpdateClause = ', password_hash = $6';
            queryParams.push(hashedPassword);
        }

        const result = await pool.query(
            `UPDATE users 
             SET username = $1, email = $2, department_id = $3, profile_image_url = $4 
             ${passwordUpdateClause} 
             WHERE id = $5 
             RETURNING id, username, email, department_id, profile_image_url`,
            queryParams
        );

        let changes = [];
        if (username && username !== currentUser.username) changes.push('Username');
        if (email && email !== currentUser.email) changes.push('Email');
        if (finalDeptId?.toString() !== currentUser.department_id?.toString()) changes.push('Department');
        if (password) changes.push('Password');
        if (file) changes.push('Avatar');

        const actionDetails = `Profile updated by user. Fields: ${changes.join(', ') || 'None'}`;
        await pool.query(
            'INSERT INTO audit_logs (action, user_id, details, category) VALUES ($1, $2, $3, $4)',
            ['USER_PROFILE_UPDATE', userId, actionDetails, 'AUTH']
        );

        res.json({ message: 'Profile updated successfully', user: result.rows[0] });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// Upload Profile Image standalone (if needed)
router.post('/upload-avatar', uploadProfile.single('avatar'), async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const avatarUrl = `/uploads/profileImage/${req.file.filename}`;

    try {
        await pool.query(
            `UPDATE users SET profile_image_url = $1 WHERE id = $2`,
            [avatarUrl, userId]
        );
        res.json({ message: 'Avatar uploaded successfully', url: avatarUrl });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// Get User Academic Status
router.get('/academic-status', async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    try {
        const result = await pool.query(
            'SELECT * FROM academic_records WHERE user_id = $1 ORDER BY semester DESC',
            [userId]
        );
        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// User: Delete Own Account (Soft Delete)
router.delete('/account', async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    const { password } = req.body;

    if (!password) {
        return res.status(400).json({ message: 'Password is required to delete account' });
    }

    try {
        // Verify password before deletion
        const userRes = await pool.query('SELECT password_hash, username FROM users WHERE id = $1 AND is_deleted = false', [userId]);
        if (userRes.rowCount === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user = userRes.rows[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Incorrect password' });
        }

        // Log the deletion before soft deleting
        await pool.query(
            'INSERT INTO audit_logs (action, user_id, details, category) VALUES ($1, $2, $3, $4)',
            ['USER_ACCOUNT_DELETE', userId, `User ${user.username} soft-deleted their own account`, 'AUTH']
        );

        // Soft delete: mark as deleted instead of removing
        await pool.query(
            'UPDATE users SET is_deleted = true, deleted_at = CURRENT_TIMESTAMP WHERE id = $1',
            [userId]
        );

        res.json({ message: 'Account deleted successfully' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
