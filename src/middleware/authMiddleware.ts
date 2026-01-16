import { type Request, type Response, type NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

const jwtInstance = (jwt as any).default || jwt;

export interface AuthRequest extends Request {
    user?: {
        id: string;
        role: string;
        unit_id: string;
        email: string;
    };
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        res.status(401).json({ error: 'Access denied. No token provided.' });
        return;
    }

    try {
        const decoded = jwtInstance.verify(token, config.jwtSecret) as any;
        (req as AuthRequest).user = decoded;
        next();
    } catch (err) {
        res.status(403).json({ error: 'Invalid token.' });
    }
};

export const optionalAuthenticateToken = (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
        try {
            const decoded = jwtInstance.verify(token, config.jwtSecret) as any;
            (req as AuthRequest).user = decoded;
        } catch (err) {
            console.warn("Optional Auth: Invalid Token", err);
            // Do not block, just proceed as anonymous
        }
    }
    next();
};

export const checkRole = (roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        const user = (req as AuthRequest).user;
        if (!user || !roles.includes(user.role)) {
            res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
            return;
        }
        next();
    };
};
