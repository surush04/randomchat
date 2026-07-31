import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../auth/auth.middleware';
import { adminMiddleware } from './admin.middleware';
import { deleteUser, getAdminStats, listUsers, setUserBanned } from './admin.service';
import adminModerationRoutes from './admin-moderation.routes';

const router = Router();

router.use(authMiddleware, adminMiddleware);
router.use(adminModerationRoutes);

router.get('/stats', async (_req: AuthRequest, res: Response) => {
  try {
    const stats = await getAdminStats();
    return res.json(stats);
  } catch {
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.get('/users', async (req: AuthRequest, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const search = String(req.query.search || '');
    const result = await listUsers(page, limit, search);
    return res.json(result);
  } catch {
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.patch('/users/:id/ban', async (req: AuthRequest, res: Response) => {
  try {
    const userId = String(req.params.id);
    const banned = !!req.body?.banned;
    const user = await setUserBanned(userId, banned, req.user!.id);
    return res.json({ user });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'USER_NOT_FOUND') {
        return res.status(404).json({ error: err.message });
      }
      if (
        err.message === 'CANNOT_BAN_SELF' ||
        err.message === 'CANNOT_BAN_ADMIN'
      ) {
        return res.status(400).json({ error: err.message });
      }
    }
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.delete('/users/:id', async (req: AuthRequest, res: Response) => {
  try {
    await deleteUser(String(req.params.id), req.user!.id);
    return res.json({ ok: true });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'USER_NOT_FOUND') {
        return res.status(404).json({ error: err.message });
      }
      if (
        err.message === 'CANNOT_DELETE_SELF' ||
        err.message === 'CANNOT_DELETE_ADMIN'
      ) {
        return res.status(400).json({ error: err.message });
      }
    }
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

export default router;
