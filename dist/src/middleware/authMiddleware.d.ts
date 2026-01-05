import { type Request, type Response, type NextFunction } from 'express';
export interface AuthRequest extends Request {
    user?: {
        id: string;
        role: string;
        unit_id: string;
        email: string;
    };
}
export declare const authenticateToken: (req: Request, res: Response, next: NextFunction) => void;
export declare const checkRole: (roles: string[]) => (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=authMiddleware.d.ts.map