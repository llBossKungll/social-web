import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import http from 'http';
import { Server } from 'socket.io';

import { initChatSocket } from './sockets/chatSocket';

// Import Routes
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import adminRoutes from './routes/adminRoutes';
import academicRoutes from './routes/academicRoutes';
import postRoutes from './routes/postRoutes';
import searchRoutes from './routes/searchRoutes';
import notificationRoutes from './routes/notificationRoutes';
import systemRoutes from './routes/systemRoutes';
import chatRoutes from './routes/chatRoutes';

import { authenticateToken } from './middlewares/authMiddleware';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: [FRONTEND_URL, 'http://localhost:5174'],
        methods: ["GET", "POST"]
    }
});

initChatSocket(io);

// Security middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: [FRONTEND_URL, 'http://localhost:5174'], credentials: true }));

app.use(express.json());
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));
console.log('Serving static files from:', path.resolve(__dirname, '../uploads'));

// Setup Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/academic', academicRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api', systemRoutes);
app.use('/api/chat', authenticateToken, chatRoutes);

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error('Unhandled error:', err);
    res.status(err.status || 500).json({
        error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message
    });
});

const PORT = process.env.APP_PORT || 3000;
server.listen(PORT, () => {
    console.log(`🌍 Server is running on port ${PORT}`);
});
