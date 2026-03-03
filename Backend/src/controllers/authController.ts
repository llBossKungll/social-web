import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import pool from '../config/db';
import jwt from 'jsonwebtoken';

export const register = async (req: Request, res: Response) => {
    // ปรับโครงสร้างรับค่าให้ตรงกับ Schema (ใช้ role_id แทน role ตรงๆ)
    const { username, email, password, department_id, role_id } = req.body;

    try {
        // 1. ตรวจสอบ Username หรือ Email ซ้ำ (อ้างอิง Index ใน SQL)
        const userCheck = await pool.query(
            'SELECT id FROM users WHERE email = $1 OR username = $2',
            [email, username]
        );

        if (userCheck.rows.length > 0) {
            return res.status(400).json({ message: 'Username or Email already exists' });
        }

        // 2. Security S1: Hash Password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // 3. บันทึกลงตาราง public.users ตาม Schema ใหม่
        const result = await pool.query(
            `INSERT INTO users 
            (username, email, password_hash, department_id, role_id) 
            VALUES ($1, $2, $3, $4, $5) 
            RETURNING id, username, email, role_id, profile_image_url`,
            [username, email, hashedPassword, department_id, role_id || 1]
        );

        // Audit Log: User Registered
        await pool.query(
            'INSERT INTO audit_logs (action, user_id, details, category) VALUES ($1, $2, $3, $4)',
            ['USER_REGISTER', result.rows[0].id, `New user registered: ${username} (${email})`, 'AUTH']
        );


        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: result.rows[0].id,
                username: result.rows[0].username,
                email: result.rows[0].email,
                roleId: result.rows[0].role_id,
                profile_image_url: result.rows[0].profile_image_url
            }
        });

    } catch (err: any) {
        console.error(err.message);
        res.status(500).json({ error: 'Database error during registration' });
    }
};

export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    try {
        // 1. ตรวจสอบว่ามี Email นี้ในระบบไหม และยังไม่ถูกลบ
        const result = await pool.query('SELECT * FROM users WHERE email = $1 AND is_deleted = false', [email]);
        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({ message: 'Invalid Email or Password' });
        }

        // 2. ตรวจสอบรหัสผ่าน (เปรียบเทียบตัวจริงกับตัวที่ Hash ไว้)
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid Email or Password' });
        }

        // 3. สร้าง JWT Token (เก็บ id และ role_id ไว้ใน token)
        const token = jwt.sign(
            { userId: user.id, roleId: user.role_id },
            process.env.JWT_SECRET || 'your_secret_key', // ต้องไปตั้งใน .env
            { expiresIn: '1d' } // อายุ Token 1 วัน
        );

        // 4. อัปเดตเวลา Last Login (ตาม Schema ที่คุณให้มา)
        await pool.query('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1', [user.id]);

        // Audit Log: User Logged In
        await pool.query(
            'INSERT INTO audit_logs (action, user_id, details, category) VALUES ($1, $2, $3, $4)',
            ['USER_LOGIN', user.id, `User logged in from ${req.ip || 'unknown'}`, 'AUTH']
        );


        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                roleId: user.role_id,
                profile_image_url: user.profile_image_url
            }
        });

    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

import { redisClient, isRedisConnected } from '../config/redisClient';

export const getDepartments = async (req: Request, res: Response) => {
    try {
        if (isRedisConnected) {
            const cached = await redisClient.get('departments');
            if (cached) {
                return res.json(JSON.parse(cached));
            }
        }

        const result = await pool.query('SELECT id, name FROM departments ORDER BY name ASC');

        if (isRedisConnected) {
            await redisClient.setEx('departments', 3600, JSON.stringify(result.rows)); // cache for 1 hour
        }

        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};