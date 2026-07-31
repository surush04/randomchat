import { prisma } from '../db';
import { disconnectUser, getLiveStats } from '../chat/socket.handler';

export interface AdminUserRow {
  id: string;
  email: string;
  displayName: string;
  role: string;
  isBanned: boolean;
  bannedAt: string | null;
  createdAt: string;
  gender: string | null;
  age: number | null;
  authType: 'email' | 'google' | 'both';
  profileComplete: boolean;
}

export async function getAdminStats() {
  const [totalUsers, bannedUsers, todayUsers, maleUsers, femaleUsers, live] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isBanned: true } }),
    prisma.user.count({
      where: {
        createdAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
    prisma.user.count({ where: { gender: 'male' } }),
    prisma.user.count({ where: { gender: 'female' } }),
    Promise.resolve(getLiveStats()),
  ]);

  return {
    totalUsers,
    bannedUsers,
    todayUsers,
    maleUsers,
    femaleUsers,
    onlineUsers: live.onlineUsers,
    queueSize: live.queueSize,
    activeSessions: live.activeSessions,
  };
}

export async function listUsers(page = 1, limit = 20, search = '') {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(100, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;
  const query = search.trim().toLowerCase();

  const where = query
    ? {
        OR: [
          { email: { contains: query } },
          { displayName: { contains: query } },
        ],
      }
    : undefined;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: safeLimit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users: users.map(toAdminUserRow),
    total,
    page: safePage,
    limit: safeLimit,
    pages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function setUserBanned(userId: string, banned: boolean, adminId: string) {
  if (userId === adminId) {
    throw new Error('CANNOT_BAN_SELF');
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  if (user.role === 'admin' && banned) {
    throw new Error('CANNOT_BAN_ADMIN');
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      isBanned: banned,
      bannedAt: banned ? new Date() : null,
    },
  });

  if (banned) {
    disconnectUser(userId);
  }

  return toAdminUserRow(updated);
}

export async function deleteUser(userId: string, adminId: string) {
  if (userId === adminId) {
    throw new Error('CANNOT_DELETE_SELF');
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  if (user.role === 'admin') {
    throw new Error('CANNOT_DELETE_ADMIN');
  }

  disconnectUser(userId);
  await prisma.user.delete({ where: { id: userId } });
}

function toAdminUserRow(user: {
  id: string;
  email: string;
  displayName: string;
  role: string;
  isBanned: boolean;
  bannedAt: Date | null;
  createdAt: Date;
  gender: string | null;
  age: number | null;
  searchGender: string | null;
  passwordHash: string | null;
  googleId: string | null;
}): AdminUserRow {
  const hasPassword = !!user.passwordHash;
  const hasGoogle = !!user.googleId;

  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    isBanned: user.isBanned,
    bannedAt: user.bannedAt?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
    gender: user.gender,
    age: user.age,
    authType: hasPassword && hasGoogle ? 'both' : hasGoogle ? 'google' : 'email',
    profileComplete: !!(user.gender && user.searchGender && user.age),
  };
}
