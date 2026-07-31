import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../auth/auth.middleware';
import { prisma } from '../db';
import {
  CURRENT_TERMS_VERSION,
  getPrivacyPolicy,
  getTermsOfService,
} from '../legal/legal.service';
import { reportUser } from '../moderation/moderation.service';

const router = Router();

router.get('/terms', (req, res) => {
  const lang = (req.query.lang as 'ru' | 'tg' | 'en') || 'tg';
  return res.json(getTermsOfService(lang));
});

router.get('/privacy', (req, res) => {
  const lang = (req.query.lang as 'ru' | 'tg' | 'en') || 'tg';
  return res.json(getPrivacyPolicy(lang));
});

router.post('/accept', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        termsAcceptedAt: new Date(),
        termsVersion: CURRENT_TERMS_VERSION,
      },
    });

    return res.json({
      ok: true,
      termsVersion: user.termsVersion,
      termsAcceptedAt: user.termsAcceptedAt,
    });
  } catch {
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.post('/report', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { userId, reason } = req.body;
    if (!userId) {
      return res.status(400).json({ error: 'USER_ID_REQUIRED' });
    }

    await reportUser(req.user!.id, userId, reason);
    return res.json({ ok: true });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'CANNOT_REPORT_SELF') {
        return res.status(400).json({ error: err.message });
      }
      if (err.message === 'ALREADY_REPORTED') {
        return res.status(409).json({ error: err.message });
      }
      if (err.message === 'USER_NOT_FOUND') {
        return res.status(404).json({ error: err.message });
      }
    }
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

export default router;
