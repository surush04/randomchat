import { Router, Response } from 'express';
import { AuthRequest } from '../auth/auth.middleware';
import {
  createBannedWord,
  deleteBannedWord,
  listBannedWords,
  toggleBannedWord,
} from '../moderation/banned-word.repository';
import { listModerationLogs } from '../moderation/moderation-log.service';
import {
  clearUserSuspension,
  listReports,
} from '../moderation/moderation.service';
import {
  clearUserBan,
  clearUserMute,
  resetUserWarnings,
} from '../moderation/punishment.service';
import { prisma } from '../db';
import { disconnectUser } from '../chat/socket.handler';

const router = Router();

router.get('/banned-words', async (req: AuthRequest, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const category = req.query.category ? String(req.query.category) : undefined;
    const result = await listBannedWords(page, 50, category);
    return res.json(result);
  } catch {
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.post('/banned-words', async (req: AuthRequest, res: Response) => {
  try {
    const { word, category, language, pattern } = req.body;
    if (!word || !category) {
      return res.status(400).json({ error: 'WORD_CATEGORY_REQUIRED' });
    }
    const row = await createBannedWord({ word, category, language, pattern });
    return res.json({ word: row });
  } catch {
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.delete('/banned-words/:id', async (req: AuthRequest, res: Response) => {
  try {
    await deleteBannedWord(String(req.params.id));
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.patch('/banned-words/:id', async (req: AuthRequest, res: Response) => {
  try {
    const row = await toggleBannedWord(String(req.params.id), !!req.body.isActive);
    return res.json({ word: row });
  } catch {
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.get('/reports', async (req: AuthRequest, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const result = await listReports(page);
    return res.json(result);
  } catch {
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.get('/logs', async (req: AuthRequest, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const userId = req.query.userId ? String(req.query.userId) : undefined;
    const result = await listModerationLogs(page, 50, userId);
    return res.json(result);
  } catch {
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.patch('/users/:id/mute', async (req: AuthRequest, res: Response) => {
  try {
    const userId = String(req.params.id);
    if (req.body.muted === false) {
      await clearUserMute(userId);
    } else {
      await prisma.user.update({
        where: { id: userId },
        data: { muteUntil: new Date(Date.now() + 60 * 60_000) },
      });
    }
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.patch('/users/:id/unban', async (req: AuthRequest, res: Response) => {
  try {
    const userId = String(req.params.id);
    await clearUserBan(userId);
    await clearUserSuspension(userId);
    await resetUserWarnings(userId);
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.patch('/users/:id/unsuspend', async (req: AuthRequest, res: Response) => {
  try {
    await clearUserSuspension(String(req.params.id));
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.post('/users/:id/disconnect', async (req: AuthRequest, res: Response) => {
  disconnectUser(String(req.params.id));
  return res.json({ ok: true });
});

export default router;
