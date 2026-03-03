import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Global socket instance (for backward compatibility)
export const socket: Socket = io(SOCKET_URL, {
    autoConnect: false
});

// Function to create authenticated socket
export const createAuthenticatedSocket = (token: string): Socket => {
    return io(SOCKET_URL, {
        autoConnect: false,
        auth: {
            token: token
        }
    });
};
