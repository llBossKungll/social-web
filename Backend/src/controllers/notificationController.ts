import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import pool from '../config/db';

export const getNotifications = async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;

    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const offset = (page - 1) * limit;

        const result = await pool.query(
            'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
            [userId, limit, offset]
        );
        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const markAsRead = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const userId = req.user?.userId;

    try {
        await pool.query('UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2', [id, userId]);
        res.json({ message: 'Notification marked as read' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

// Internal Helper
export const createNotification = async (userId: number, title: string, message: string, type: string, relatedId?: number) => {
    try {
        await pool.query(
            'INSERT INTO notifications (user_id, title, message, type, related_id) VALUES ($1, $2, $3, $4, $5)',
            [userId, title, message, type, relatedId || null]
        );

        // Record log
        await pool.query(
            'INSERT INTO audit_logs (action, user_id, details, category) VALUES ($1, $2, $3, $4)',
            ['NOTIFICATION_SENT', userId, `Notif: ${title}`, 'SYSTEM']
        );
    } catch (err: any) {
        console.error('Error creating notification:', err.message);
    }
};
