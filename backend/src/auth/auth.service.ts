import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db';
import { config } from '../config';
import { hasAcceptedCurrentTerms } from '../legal/legal.service';
import {
  expireTemporaryRestrictions,
  isCurrentlyBanned,
} from '../moderation/punishment.service';

export type Gender = 'male' | 'female';
export type SearchGender = 'male' | 'female' | 'any';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  gender: Gender | null;
  searchGender: SearchGender | null;
  age: number | null;
  searchAgeMin: number | null;
  searchAgeMax: number | null;
  profileComplete: boolean;
  role: 'user' | 'admin';
  isBanned: boolean;
  termsAccepted: boolean;
  warningCount: number;
  muteUntil: string | null;
  banUntil: string | null;
  isPermanentBan: boolean;
  isSuspended: boolean;
  reportCount: number;
}

export interface ProfileInput {
  gender: Gender;
  searchGender: SearchGender;
  age: number;
  searchAgeMin: number;
  searchAgeMax: number;
}

export function toAuthUser(user: {
  id: string;
  email: string;
  displayName: string;
  gender: string | null;
  searchGender: string | null;
  age: number | null;
  searchAgeMin: number | null;
  searchAgeMax: number | null;
  role?: string;
  isBanned?: boolean;
  termsAcceptedAt?: Date | null;
  termsVersion?: string | null;
  warningCount?: number;
  muteUntil?: Date | null;
  banUntil?: Date | null;
  isPermanentBan?: boolean;
  isSuspended?: boolean;
  reportCount?: number;
}): AuthUser {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    gender: (user.gender as Gender) || null,
    searchGender: (user.searchGender as SearchGender) || null,
    age: user.age,
    searchAgeMin: user.searchAgeMin,
    searchAgeMax: user.searchAgeMax,
    profileComplete: !!(user.gender && user.searchGender && user.age),
    role: user.role === 'admin' ? 'admin' : 'user',
    isBanned: isCurrentlyBanned({
      isBanned: !!user.isBanned,
      banUntil: user.banUntil ?? null,
      isPermanentBan: !!user.isPermanentBan,
    }),
    termsAccepted: hasAcceptedCurrentTerms({
      termsAcceptedAt: user.termsAcceptedAt ?? null,
      termsVersion: user.termsVersion ?? null,
    }),
    warningCount: user.warningCount ?? 0,
    muteUntil: user.muteUntil?.toISOString() ?? null,
    banUntil: user.banUntil?.toISOString() ?? null,
    isPermanentBan: !!user.isPermanentBan,
    isSuspended: !!user.isSuspended,
    reportCount: user.reportCount ?? 0,
  };
}

export async function ensureAccessAllowed(userId: string) {
  await expireTemporaryRestrictions(userId);
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('USER_NOT_FOUND');
  if (user.isSuspended) throw new Error('USER_SUSPENDED');
  if (isCurrentlyBanned(user)) throw new Error('BANNED');
  return user;
}

export function ensureNotBanned(user: {
  isBanned?: boolean;
  isPermanentBan?: boolean;
  banUntil?: Date | null;
  isSuspended?: boolean;
}) {
  if (user.isSuspended) throw new Error('USER_SUSPENDED');
  if (
    isCurrentlyBanned({
      isBanned: !!user.isBanned,
      banUntil: user.banUntil ?? null,
      isPermanentBan: !!user.isPermanentBan,
    })
  ) {
    throw new Error('BANNED');
  }
}

export async function registerUser(
  email: string,
  password: string,
  displayName: string
): Promise<{ user: AuthUser; token: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw new Error('EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      passwordHash,
      displayName: displayName.trim(),
    },
  });

  const token = signToken(user.id);
  ensureNotBanned(user);
  return { user: toAuthUser(user), token };
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ user: AuthUser; token: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (!user) {
    throw new Error('INVALID_CREDENTIALS');
  }

  if (!user.passwordHash) {
    throw new Error('USE_GOOGLE_LOGIN');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new Error('INVALID_CREDENTIALS');
  }

  ensureNotBanned(user);
  const token = signToken(user.id);
  return { user: toAuthUser(user), token };
}

export async function getUserById(id: string): Promise<AuthUser | null> {
  await expireTemporaryRestrictions(id);
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return null;
  return toAuthUser(user);
}

export async function updateUserProfile(
  userId: string,
  profile: ProfileInput
): Promise<AuthUser> {
  if (!['male', 'female'].includes(profile.gender)) {
    throw new Error('INVALID_GENDER');
  }
  if (!['male', 'female', 'any'].includes(profile.searchGender)) {
    throw new Error('INVALID_SEARCH_GENDER');
  }
  if (profile.age < 13 || profile.age > 99) {
    throw new Error('INVALID_AGE');
  }
  if (profile.searchAgeMin < 13 || profile.searchAgeMax > 99) {
    throw new Error('INVALID_AGE_RANGE');
  }
  if (profile.searchAgeMin > profile.searchAgeMax) {
    throw new Error('INVALID_AGE_RANGE');
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      gender: profile.gender,
      searchGender: profile.searchGender,
      age: profile.age,
      searchAgeMin: profile.searchAgeMin,
      searchAgeMax: profile.searchAgeMax,
    },
  });

  return toAuthUser(user);
}

export async function bootstrapAdmin() {
  if (!config.adminEmail) return;

  await prisma.user.updateMany({
    where: { email: config.adminEmail },
    data: { role: 'admin' },
  });
}

export function signToken(userId: string): string {
  return jwt.sign({ userId }, config.jwtSecret, { expiresIn: '7d' });
}

export function verifyToken(token: string): { userId: string } | null {
  try {
    const payload = jwt.verify(token, config.jwtSecret) as { userId: string };
    return { userId: payload.userId };
  } catch {
    return null;
  }
}
