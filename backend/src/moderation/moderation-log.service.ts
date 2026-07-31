import { prisma } from '../db';

export async function logModerationEvent(data: {
  userId: string;
  message: string;
  rule: string;
  action: string;
  ip?: string;
  device?: string;
  metadata?: Record<string, unknown>;
}) {
  return prisma.moderationLog.create({
    data: {
      userId: data.userId,
      message: data.message.slice(0, 2000),
      rule: data.rule,
      action: data.action,
      ip: data.ip,
      device: data.device,
      metadata: data.metadata ? JSON.stringify(data.metadata) : null,
    },
  });
}

export async function listModerationLogs(page = 1, limit = 50, userId?: string) {
  const skip = (page - 1) * limit;
  const where = userId ? { userId } : undefined;

  const [items, total] = await Promise.all([
    prisma.moderationLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        user: { select: { email: true, displayName: true } },
      },
    }),
    prisma.moderationLog.count({ where }),
  ]);

  return { items, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}
