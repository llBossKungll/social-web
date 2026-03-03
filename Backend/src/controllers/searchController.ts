import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import pool from '../config/db';

export const searchOverview = async (req: AuthRequest, res: Response) => {
    const { q, type } = req.query;
    const query = `%${q}%`;

    try {
        let results: any = {};

        if (!type || type === 'all' || type === 'users') {

            const users = await pool.query(`
                SELECT u.id, u.username, u.profile_image_url, d.name as department_name, r.role_name
                FROM users u
                LEFT JOIN departments d ON u.department_id = d.id
                LEFT JOIN roles r ON u.role_id = r.id
                WHERE u.username ILIKE $1
                LIMIT 10
            `, [query]);
            results.users = users.rows;
        }

        if (!type || type === 'all' || type === 'posts') {

            const userId = req.user?.userId;
            const userDeptId = (await pool.query('SELECT department_id FROM users WHERE id = $1', [userId])).rows[0]?.department_id;

            const posts = await pool.query(`
                SELECT p.*, u.username, u.profile_image_url
                FROM posts p
                JOIN users u ON p.author_id = u.id
                WHERE (p.title ILIKE $1 OR p.content ILIKE $1)
                AND (p.visibility = 'public' OR (p.visibility = 'department' AND p.department_id = $2) OR p.author_id = $3)
                LIMIT 10
            `, [query, userDeptId, userId]);
            results.posts = posts.rows;
        }

        if (!type || type === 'all' || type === 'departments') {

            const depts = await pool.query(`
                SELECT * FROM departments WHERE name ILIKE $1 LIMIT 10
            `, [query]);
            results.departments = depts.rows;
        }

        res.json(results);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};
