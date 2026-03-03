import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import pool from '../config/db';

interface AuthSocket extends Socket {
    userId?: number;
    roleId?: number;
}

export const initChatSocket = (io: Server) => {
    // Socket.io authentication middleware
    io.use((socket: AuthSocket, next) => {
        const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
        if (!token) {
            return next(new Error('Authentication required'));
        }
        try {
            const secret = process.env.JWT_SECRET;
            if (!secret) return next(new Error('Server configuration error'));
            const decoded = jwt.verify(token, secret) as { userId: number; roleId: number };
            socket.userId = decoded.userId;
            socket.roleId = decoded.roleId;
            next();
        } catch (err) {
            return next(new Error('Invalid or expired token'));
        }
    });

    io.on('connection', (socket: AuthSocket) => {
        console.log(`User connected: ${socket.id} (userId: ${socket.userId})`);

        socket.on('join_room', (roomId: string) => {
            socket.join(roomId.toString());
            console.log(`User ${socket.userId} joined room ${roomId}`);
        });

        socket.on('join_notifications', (userId: number) => {
            // Only allow joining own notification room
            if (userId === socket.userId) {
                socket.join(`user_${userId}`);
            }
        });

        socket.on('send_message', async (data: { roomId: number, content: string, mediaUrl?: string, mediaType?: string }) => {
            const { roomId, content, mediaUrl, mediaType } = data;
            const senderId = socket.userId!;
            const isAdmin = socket.roleId === 3;

            try {
                // Check if sender is deleted
                const userCheck = await pool.query('SELECT is_deleted FROM users WHERE id = $1', [senderId]);
                if (userCheck.rowCount === 0 || userCheck.rows[0].is_deleted) {
                    socket.emit('error', { message: 'Your account has been deleted. You cannot send messages.' });
                    return;
                }

                // Check if user is an active member of the room (skip for admin)
                if (!isAdmin) {
                    const membership = await pool.query(
                        'SELECT status FROM room_members WHERE room_id = $1 AND user_id = $2',
                        [roomId, senderId]
                    );

                    if (membership.rowCount === 0) {
                        socket.emit('error', { message: 'You are not a member of this room' });
                        return;
                    }

                    if (membership.rows[0].status !== 'active') {
                        socket.emit('error', { message: 'You need to accept the chat request first' });
                        return;
                    }
                }

                // Check if other room members are deleted - if so, disable the room (skip for admin)
                let otherMembers: { rows: Array<{ user_id: number; is_deleted: boolean }> } | null = null;
                if (!isAdmin) {
                    const result = await pool.query(`
                        SELECT rm.user_id, u.is_deleted 
                        FROM room_members rm 
                        JOIN users u ON rm.user_id = u.id 
                        WHERE rm.room_id = $1 AND rm.user_id != $2
                    `, [roomId, senderId]);
                    
                    const deletedMembers = result.rows.filter(m => m.is_deleted);
                    if (deletedMembers.length > 0 && result.rows.length === deletedMembers.length) {
                        socket.emit('error', { message: 'This chat room is no longer active because the other user has been deleted.' });
                        return;
                    }
                    otherMembers = result;
                } else {
                    // For admin, get all members for notifications
                    const result = await pool.query(`
                        SELECT rm.user_id, u.is_deleted 
                        FROM room_members rm 
                        JOIN users u ON rm.user_id = u.id 
                        WHERE rm.room_id = $1 AND rm.user_id != $2
                    `, [roomId, senderId]);
                    otherMembers = result;
                }

                // Save to database
                const result = await pool.query(
                    'INSERT INTO messages (room_id, sender_id, content, media_url, media_type) VALUES ($1, $2, $3, $4, $5) RETURNING *',
                    [roomId, senderId, content, mediaUrl || null, mediaType || null]
                );

                const newMessage = await pool.query(`
                    SELECT m.*, u.username, u.profile_image_url 
                    FROM messages m
                    JOIN users u ON m.sender_id = u.id
                    WHERE m.id = $1
                `, [result.rows[0].id]);

                // Broadcast to everyone in the room
                io.to(roomId.toString()).emit('receive_message', newMessage.rows[0]);

                // Create Notification for other members (only if they are not deleted)
                if (otherMembers) {
                    const activeMembers = otherMembers.rows.filter(m => !m.is_deleted);
                    for (const row of activeMembers) {
                        await pool.query(
                            'INSERT INTO notifications (user_id, title, message, type, related_id) VALUES ($1, $2, $3, $4, $5)',
                            [row.user_id, 'New Message', content.substring(0, 50), 'CHAT', roomId]
                        );
                        io.to(`user_${row.user_id}`).emit('new_notification', {
                            type: 'CHAT',
                            message: `New message: ${content.substring(0, 30)}...`,
                            related_id: roomId
                        });
                    }
                }

            } catch (err) {
                console.error('Error saving message:', err);
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.id} (userId: ${socket.userId})`);
        });
    });
};

