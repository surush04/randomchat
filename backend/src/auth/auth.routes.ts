import { Router, Request, Response } from 'express';
import { loginUser, registerUser, updateUserProfile } from './auth.service';
import { loginWithGoogle } from './google.service';
import { authMiddleware, AuthRequest } from './auth.middleware';

const router = Router();

router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, displayName } = req.body;

    if (!email || !password || !displayName) {
      return res.status(400).json({ error: 'EMAIL_PASSWORD_NAME_REQUIRED' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'PASSWORD_TOO_SHORT' });
    }

    const result = await registerUser(email, password, displayName);
    return res.json(result);
  } catch (err) {
    if (err instanceof Error && err.message === 'EMAIL_EXISTS') {
      return res.status(409).json({ error: 'EMAIL_EXISTS' });
    }
    if (err instanceof Error && err.message === 'BANNED') {
      return res.status(403).json({ error: 'BANNED' });
    }
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'EMAIL_PASSWORD_REQUIRED' });
    }

    const result = await loginUser(email, password);
    return res.json(result);
  } catch (err) {
    if (err instanceof Error && err.message === 'INVALID_CREDENTIALS') {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
    }
    if (err instanceof Error && err.message === 'USE_GOOGLE_LOGIN') {
      return res.status(400).json({ error: 'USE_GOOGLE_LOGIN' });
    }
    if (err instanceof Error && err.message === 'BANNED') {
      return res.status(403).json({ error: 'BANNED' });
    }
    if (err instanceof Error && err.message === 'USER_SUSPENDED') {
      return res.status(403).json({ error: 'USER_SUSPENDED' });
    }
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.post('/google', async (req: Request, res: Response) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ error: 'GOOGLE_TOKEN_REQUIRED' });
    }

    const result = await loginWithGoogle(idToken);
    return res.json(result);
  } catch (err) {
    if (err instanceof Error && err.message === 'GOOGLE_NOT_CONFIGURED') {
      return res.status(503).json({ error: 'GOOGLE_NOT_CONFIGURED' });
    }
    if (err instanceof Error && err.message === 'INVALID_GOOGLE_TOKEN') {
      return res.status(401).json({ error: 'INVALID_GOOGLE_TOKEN' });
    }
    if (err instanceof Error && err.message === 'BANNED') {
      return res.status(403).json({ error: 'BANNED' });
    }
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

router.put('/profile', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { gender, searchGender, age, searchAgeMin, searchAgeMax } = req.body;

    if (!gender || !searchGender || age == null) {
      return res.status(400).json({ error: 'PROFILE_FIELDS_REQUIRED' });
    }

    const user = await updateUserProfile(req.user!.id, {
      gender,
      searchGender,
      age: Number(age),
      searchAgeMin: Number(searchAgeMin ?? 13),
      searchAgeMax: Number(searchAgeMax ?? 99),
    });

    return res.json({ user });
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('INVALID_')) {
      return res.status(400).json({ error: err.message });
    }
    return res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

export default router;
