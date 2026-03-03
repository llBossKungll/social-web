import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';

/**
 * Middleware to authorize users based on roles
 * @param allowedRoles - Array of numeric role IDs
 */
export const authorizeRoles = (...allowedRoles: number[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // We assume req.user has a roleId property
        // This should be added during the login/JWT signing phase or fetched in authenticateToken
        const userRoleId = req.user.roleId;

        if (!allowedRoles.includes(userRoleId)) {
            return res.status(403).json({
                message: `Forbidden: Access denied for your role (ID: ${userRoleId})`
            });
        }

        next();
    };
};
