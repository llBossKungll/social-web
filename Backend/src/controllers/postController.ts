import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import pool from '../config/db';

export const createPost = async (req: AuthRequest, res: Response) => {
    // 1. รับข้อมูลจาก Body
    const { content, title, visibility, department_id } = req.body;
    const authorId = req.user?.userId;
    const file = req.file;

    if (!content) {
        return res.status(400).json({ message: 'Content is required' });
    }

    try {
        let mediaUrl = null;
        let mediaType = null;

        if (file) {
            mediaUrl = `/uploads/postImage/${file.filename}`;
            mediaType = file.mimetype.startsWith('image/') ? 'image' : 'file';
        }

        // 2. Insert ข้อมูลลงตาราง posts
        const result = await pool.query(
            `INSERT INTO posts (content, author_id, title, visibility, department_id, media_url, media_type) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) 
             RETURNING *`,
            [content, authorId, title, visibility || 'public', department_id || null, mediaUrl, mediaType]
        );

        // Record Audit Log
        await pool.query(
            'INSERT INTO audit_logs (action, user_id, details, category) VALUES ($1, $2, $3, $4)',
            ['CREATE_POST', authorId, `Post created: ${title || 'No Title'}`, 'POST']
        );

        res.status(201).json({
            message: 'Post created successfully',
            post: result.rows[0]
        });

    } catch (err: any) {
        console.error(err.message);
        res.status(500).json({ error: 'Database error while creating post' });
    }
};

// Feed Logic: Show relevant posts (exclude posts from deleted users)
export const getAllPosts = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        const userDeptId = (await pool.query('SELECT department_id FROM users WHERE id = $1', [userId])).rows[0]?.department_id;

        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;
        const offset = (page - 1) * limit;

        const result = await pool.query(
            `SELECT p.*, u.username, u.profile_image_url, u.role_id, d.name as department_name
             FROM posts p 
             JOIN users u ON p.author_id = u.id 
             LEFT JOIN departments d ON u.department_id = d.id
             WHERE u.is_deleted = false
             AND (p.visibility = 'public'
             OR (p.visibility = 'department' AND p.department_id = $1)
             OR p.author_id = $2)
             ORDER BY p.created_at DESC
             LIMIT $3 OFFSET $4`,
            [userDeptId, userId, limit, offset]
        );
        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const updatePost = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { title, content, visibility } = req.body;
    const userId = req.user?.userId;
    const userRole = req.user?.roleId;

    try {
        const postRes = await pool.query('SELECT author_id FROM posts WHERE id = $1', [id]);
        if (postRes.rowCount === 0) return res.status(404).json({ message: 'Post not found' });

        const post = postRes.rows[0];
        if (post.author_id !== userId && userRole !== 3) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        const result = await pool.query(
            `UPDATE posts 
             SET title = COALESCE($1, title), 
                 content = COALESCE($2, content),
                 visibility = COALESCE($3, visibility)
             WHERE id = $4
             RETURNING *`,
            [title, content, visibility, id]
        );

        await pool.query(
            "INSERT INTO audit_logs (action, user_id, details, category) VALUES ($1, $2, $3, 'POST')",
            ['POST_UPDATE', userId, `Post ${id} updated by ${userRole === 3 ? 'Admin' : 'Author'}`]
        );

        res.json({ message: 'Post updated', post: result.rows[0] });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const deletePost = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const userId = req.user?.userId;
    const userRole = req.user?.roleId;

    try {
        const postRes = await pool.query('SELECT author_id, title FROM posts WHERE id = $1', [id]);
        if (postRes.rowCount === 0) return res.status(404).json({ message: 'Post not found' });

        const post = postRes.rows[0];
        if (post.author_id !== userId && userRole !== 3) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        await pool.query('DELETE FROM posts WHERE id = $1', [id]);

        await pool.query(
            "INSERT INTO audit_logs (action, user_id, details, category) VALUES ($1, $2, $3, 'POST')",
            ['POST_DELETE', userId, `Post ${id} deleted (${post.title}) by ${userRole === 3 ? 'Admin' : 'Author'}`]
        );

        res.json({ message: 'Post deleted' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};
