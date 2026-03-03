import { Response } from 'express';
import pool from '../config/db';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getRooms = async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    const roleId = req.user?.roleId;
    const isAdmin = roleId === 3;

    try {
        await ensureGlobalRooms(userId!);

        let result;
        
        if (isAdmin) {
            // Admin sees ALL rooms (for moderation)
            result = await pool.query(`
                SELECT cr.*, 
                       (SELECT content FROM messages WHERE room_id = cr.id ORDER BY created_at DESC LIMIT 1) as last_message,
                       (SELECT created_at FROM messages WHERE room_id = cr.id ORDER BY created_at DESC LIMIT 1) as last_message_at,
                       COALESCE(rm.status, 'not_member') as member_status,
                       CASE 
                         WHEN cr.type = 'private' THEN (
                           SELECT u.username 
                           FROM room_members rm2 
                           JOIN users u ON rm2.user_id = u.id 
                           WHERE rm2.room_id = cr.id AND rm2.user_id != $1
                           LIMIT 1
                         )
                         ELSE cr.name 
                       END as display_name,
                       (
                         SELECT u.profile_image_url 
                         FROM room_members rm2 
                         JOIN users u ON rm2.user_id = u.id 
                         WHERE rm2.room_id = cr.id AND rm2.user_id != $1
                         LIMIT 1
                       ) as partner_image,
                       (
                         SELECT u.is_deleted 
                         FROM room_members rm2 
                         JOIN users u ON rm2.user_id = u.id 
                         WHERE rm2.room_id = cr.id AND rm2.user_id != $1
                         LIMIT 1
                       ) as partner_is_deleted,
                       (
                         SELECT u.deleted_at 
                         FROM room_members rm2 
                         JOIN users u ON rm2.user_id = u.id 
                         WHERE rm2.room_id = cr.id AND rm2.user_id != $1
                         LIMIT 1
                       ) as partner_deleted_at
                FROM chat_rooms cr
                LEFT JOIN room_members rm ON cr.id = rm.room_id AND rm.user_id = $1
                ORDER BY last_message_at DESC NULLS LAST
            `, [userId]);
        } else {
            // Regular users see only their rooms (excluding hidden ones)
            result = await pool.query(`
                SELECT cr.*, 
                       (SELECT content FROM messages WHERE room_id = cr.id ORDER BY created_at DESC LIMIT 1) as last_message,
                       (SELECT created_at FROM messages WHERE room_id = cr.id ORDER BY created_at DESC LIMIT 1) as last_message_at,
                       rm.status as member_status,
                       CASE 
                         WHEN cr.type = 'private' THEN (
                           SELECT u.username 
                           FROM room_members rm2 
                           JOIN users u ON rm2.user_id = u.id 
                           WHERE rm2.room_id = cr.id AND rm2.user_id != $1 
                           LIMIT 1
                         )
                         ELSE cr.name 
                       END as display_name,
                       (
                         SELECT u.profile_image_url 
                         FROM room_members rm2 
                         JOIN users u ON rm2.user_id = u.id 
                         WHERE rm2.room_id = cr.id AND rm2.user_id != $1 
                         LIMIT 1
                       ) as partner_image,
                       (
                         SELECT u.is_deleted 
                         FROM room_members rm2 
                         JOIN users u ON rm2.user_id = u.id 
                         WHERE rm2.room_id = cr.id AND rm2.user_id != $1 
                         LIMIT 1
                       ) as partner_is_deleted,
                       (
                         SELECT u.deleted_at 
                         FROM room_members rm2 
                         JOIN users u ON rm2.user_id = u.id 
                         WHERE rm2.room_id = cr.id AND rm2.user_id != $1 
                         LIMIT 1
                       ) as partner_deleted_at
                FROM chat_rooms cr
                JOIN room_members rm ON cr.id = rm.room_id
                WHERE rm.user_id = $1 AND rm.is_hidden = false
                ORDER BY last_message_at DESC NULLS LAST
            `, [userId]);
        }

        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};


export const getMessages = async (req: AuthRequest, res: Response) => {
    const { roomId } = req.params;
    const userId = req.user?.userId;
    const roleId = req.user?.roleId;
    const isAdmin = roleId === 3;

    try {
        // Admin can view any room's messages for moderation
        if (!isAdmin) {
            const membership = await pool.query('SELECT status FROM room_members WHERE room_id = $1 AND user_id = $2', [roomId, userId]);
            if (membership.rowCount === 0) {
                return res.status(403).json({ message: 'Not a member of this room' });
            }
        }

        const result = await pool.query(`
            SELECT m.*, u.username, u.profile_image_url 
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.room_id = $1
            ORDER BY m.created_at ASC
        `, [roomId]);

        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const getOrCreatePrivateRoom = async (req: AuthRequest, res: Response) => {
    const { targetUserId } = req.body;
    const userId = req.user?.userId;

    if (userId === targetUserId) {
        return res.status(400).json({ message: "Cannot chat with yourself" });
    }

    try {
        // FIX: Check for existing room in BOTH directions (userId -> target OR target -> userId)
        const existingRoom = await pool.query(`
            SELECT cr.id 
            FROM chat_rooms cr
            JOIN room_members rm1 ON cr.id = rm1.room_id
            JOIN room_members rm2 ON cr.id = rm2.room_id
            WHERE cr.type = 'private' 
              AND ((rm1.user_id = $1 AND rm2.user_id = $2) OR (rm1.user_id = $2 AND rm2.user_id = $1))
        `, [userId, targetUserId]);

        if (existingRoom.rowCount! > 0) {
            return res.json(existingRoom.rows[0]);
        }

        // Logic check for acceptance (Task 5)
        const userRes = await pool.query('SELECT department_id, role_id FROM users WHERE id = $1', [userId]);
        const targetRes = await pool.query('SELECT department_id, role_id FROM users WHERE id = $1', [targetUserId]);

        const user = userRes.rows[0];
        const target = targetRes.rows[0];

        let requesterStatus = 'active';
        let targetStatus = 'active';
        
        // If Role Student (1) and different department, target needs to accept
        if (user.role_id === 1 && target.role_id === 1 && user.department_id !== target.department_id) {
            // Both are students from different departments - target needs to accept
            targetStatus = 'pending';
        }

        const newRoom = await pool.query(
            "INSERT INTO chat_rooms (name, type) VALUES ($1, 'private') RETURNING id",
            [`Private: ${Math.min(userId!, targetUserId)}-${Math.max(userId!, targetUserId)}`]
        );
        const roomId = newRoom.rows[0].id;

        // Add both members with appropriate status
        await pool.query('INSERT INTO room_members (room_id, user_id, status) VALUES ($1, $2, $3)', [roomId, userId, requesterStatus]);
        await pool.query('INSERT INTO room_members (room_id, user_id, status) VALUES ($1, $2, $3)', [roomId, targetUserId, targetStatus]);

        res.json({ id: roomId, status: targetStatus });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const acceptChatRequest = async (req: AuthRequest, res: Response) => {
    const { roomId } = req.params;
    const userId = req.user?.userId;

    try {
        await pool.query('UPDATE room_members SET status = $1 WHERE room_id = $2 AND user_id = $3', ['active', roomId, userId]);
        res.json({ message: 'Chat accepted' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

const ensureGlobalRooms = async (userId: number) => {
    const userRes = await pool.query('SELECT department_id FROM users WHERE id = $1', [userId]);
    const deptId = userRes.rows[0].department_id;

    let collegeRoom = await pool.query("SELECT id FROM chat_rooms WHERE type = 'college' LIMIT 1");
    if (collegeRoom.rowCount === 0) {
        collegeRoom = await pool.query("INSERT INTO chat_rooms (name, type) VALUES ('College Global Chat', 'college') RETURNING id");
    }
    const collegeRoomId = collegeRoom.rows[0].id;

    const collegeMembership = await pool.query('SELECT 1 FROM room_members WHERE room_id = $1 AND user_id = $2', [collegeRoomId, userId]);
    if (collegeMembership.rowCount === 0) {
        await pool.query('INSERT INTO room_members (room_id, user_id, status) VALUES ($1, $2, $3)', [collegeRoomId, userId, 'active']);
    }

    if (deptId) {
        const deptRes = await pool.query('SELECT name FROM departments WHERE id = $1', [deptId]);
        const deptName = deptRes.rows[0].name;

        let deptRoom = await pool.query("SELECT id FROM chat_rooms WHERE type = 'department' AND name = $1", [`Dept: ${deptName}`]);
        if (deptRoom.rowCount === 0) {
            deptRoom = await pool.query("INSERT INTO chat_rooms (name, type) VALUES ($1, 'department') RETURNING id", [`Dept: ${deptName}`]);
        }
        const deptRoomId = deptRoom.rows[0].id;

        const deptMembership = await pool.query('SELECT 1 FROM room_members WHERE room_id = $1 AND user_id = $2', [deptRoomId, userId]);
        if (deptMembership.rowCount === 0) {
            await pool.query('INSERT INTO room_members (room_id, user_id, status) VALUES ($1, $2, $3)', [deptRoomId, userId, 'active']);
        }
    }
};

// Hide chat room for user (soft delete from user's view)
export const hideRoom = async (req: AuthRequest, res: Response) => {
    const { roomId } = req.params;
    const userId = req.user?.userId;

    console.log(`[hideRoom] roomId: ${roomId}, userId: ${userId}`);

    try {
        // Check if user is a member of the room (including rooms with deleted users)
        const membership = await pool.query(
            'SELECT 1 FROM room_members WHERE room_id = $1 AND user_id = $2',
            [roomId, userId]
        );

        console.log(`[hideRoom] membership check:`, membership.rowCount);

        if (membership.rowCount === 0) {
            return res.status(403).json({ message: 'You are not a member of this room' });
        }

        // Mark room as hidden for this user
        const updateResult = await pool.query(
            'UPDATE room_members SET is_hidden = true WHERE room_id = $1 AND user_id = $2',
            [roomId, userId]
        );

        console.log(`[hideRoom] update result:`, updateResult.rowCount);

        // Get room info for audit log
        const roomInfo = await pool.query(`
            SELECT cr.name, cr.type, 
                   (SELECT u.username FROM room_members rm 
                    JOIN users u ON rm.user_id = u.id 
                    WHERE rm.room_id = cr.id AND rm.user_id != $1 LIMIT 1) as partner_username
            FROM chat_rooms cr WHERE cr.id = $2
        `, [userId, roomId]);

        const roomName = roomInfo.rows[0]?.name || `Room ${roomId}`;
        const partnerName = roomInfo.rows[0]?.partner_username || 'Unknown';

        // Audit log
        await pool.query(
            'INSERT INTO audit_logs (action, user_id, details, category) VALUES ($1, $2, $3, $4)',
            ['CHAT_ROOM_HIDE', userId, `User hid chat room: ${roomName} (partner: ${partnerName})`, 'CHAT']
        );

        res.json({ message: 'Chat hidden successfully' });
    } catch (err: any) {
        console.error(`[hideRoom] Error:`, err);
        res.status(500).json({ error: err.message });
    }
};
