import { Request, Response, NextFunction } from 'express';
import { getUserById, verifyToken, AuthUser } from './auth.service';

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export async function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'AUTH_REQUIRED' });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'INVALID_TOKEN' });
  }

  const user = await getUserById(payload.userId);
  if (!user) {
    return res.status(401).json({ error: 'USER_NOT_FOUND' });
  }

  req.user = user;
  next();
}
