import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// สร้าง Interface เพื่อขยายความสามารถของ Request ให้เก็บข้อมูล User ได้
export interface AuthRequest extends Request {
    user?: {
        userId: number;
        roleId: number;
    };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
    // 1. ดึง Token จาก Header "Authorization"
    // รูปแบบปกติคือ: "Bearer <token>"
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access Denied: No Token Provided' });
    }

    try {
        // 2. ตรวจสอบความถูกต้องของ Token
        const secret = process.env.JWT_SECRET;
        if (!secret) throw new Error('JWT_SECRET environment variable is not set');
        const decoded = jwt.verify(token, secret) as { userId: number; roleId: number };

        // 3. แนบข้อมูล User เข้าไปใน Request เพื่อให้ Controller ใช้งานต่อได้
        req.user = decoded;

        // 4. ให้ผ่านไปทำขั้นตอนถัดไป (Controller)
        next();
    } catch (err) {
        return res.status(403).json({ message: 'Invalid or Expired Token' });
    }
};