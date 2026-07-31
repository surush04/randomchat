import { OAuth2Client } from 'google-auth-library';
import { prisma } from '../db';
import { config } from '../config';
import { signToken, toAuthUser, AuthUser, ensureNotBanned } from './auth.service';

const client = new OAuth2Client();

function getAllowedClientIds(): string[] {
  return [config.googleClientId, config.googleAndroidClientId].filter(Boolean);
}

export async function loginWithGoogle(
  idToken: string
): Promise<{ user: AuthUser; token: string }> {
  const allowedClients = getAllowedClientIds();
  if (allowedClients.length === 0) {
    throw new Error('GOOGLE_NOT_CONFIGURED');
  }

  const ticket = await client.verifyIdToken({ idToken });
  const payload = ticket.getPayload();

  if (!payload?.email || !payload.sub) {
    throw new Error('INVALID_GOOGLE_TOKEN');
  }

  if (!payload.aud || !allowedClients.includes(payload.aud)) {
    throw new Error('INVALID_GOOGLE_TOKEN');
  }

  const googleId = payload.sub;
  const email = payload.email.toLowerCase();
  const displayName = payload.name || email.split('@')[0];

  let user = await prisma.user.findFirst({
    where: { OR: [{ googleId }, { email }] },
  });

  if (user) {
    if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId },
      });
    }
  } else {
    user = await prisma.user.create({
      data: {
        googleId,
        email,
        displayName,
        passwordHash: null,
      },
    });
  }

  ensureNotBanned(user);
  const token = signToken(user.id);
  return {
    user: toAuthUser(user),
    token,
  };
}
