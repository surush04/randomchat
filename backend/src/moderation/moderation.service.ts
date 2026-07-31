import { prisma } from '../db';
import { aiModerationService } from './ai/ai-moderation.service';
import { logModerationEvent } from './moderation-log.service';
import {
  applyFiveHourBan,
  applyViolationPenalty,
  expireTemporaryRestrictions,
  isCurrentlyBanned,
  isCurrentlyMuted,
  REPORT_BAN_THRESHOLD,
} from './punishment.service';
import { wordFilterService } from './text/word-filter.service';
import { ModerationCheckResult, ModerationContext } from './types';

export class ModerationService {
  async ensureUserAccess(userId: string) {
    await expireTemporaryRestrictions(userId);
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('USER_NOT_FOUND');

    if (user.isSuspended) throw new Error('USER_SUSPENDED');
    if (isCurrentlyBanned(user)) throw new Error('USER_BANNED');
    if (isCurrentlyMuted(user.muteUntil)) throw new Error('USER_MUTED');

    return user;
  }

  async checkMessage(
    text: string,
    context: ModerationContext
  ): Promise<ModerationCheckResult> {
    await expireTemporaryRestrictions(context.userId);

    const user = await prisma.user.findUnique({ where: { id: context.userId } });
    if (!user) {
      return {
        allowed: false,
        rule: 'user_not_found',
        action: 'blocked',
        messageKey: 'MODERATION_BLOCKED',
      };
    }

    if (user.isSuspended) {
      return {
        allowed: false,
        rule: 'user_suspended',
        action: 'blocked',
        messageKey: 'USER_SUSPENDED',
      };
    }

    if (isCurrentlyBanned(user)) {
      return {
        allowed: false,
        rule: 'user_banned',
        action: 'blocked',
        messageKey: 'USER_BANNED',
      };
    }

    if (isCurrentlyMuted(user.muteUntil)) {
      return {
        allowed: false,
        rule: 'user_muted',
        action: 'blocked',
        messageKey: 'USER_MUTED',
        punishment: {
          warningCount: user.warningCount,
          muteUntil: user.muteUntil?.toISOString() ?? null,
          banUntil: user.banUntil?.toISOString() ?? null,
          isPermanentBan: user.isPermanentBan,
        },
      };
    }

    const wordHit = await wordFilterService.scan(text);
    if (wordHit) {
      return this.handleViolation(text, context, wordHit.rule, wordHit.category);
    }

    const aiResult = await aiModerationService.analyze(text);
    if (aiResult.flagged) {
      return this.handleViolation(
        text,
        context,
        `ai:${aiResult.provider}:${aiResult.categories.join(',')}`,
        aiResult.categories[0] ?? 'ai_moderation'
      );
    }

    return {
      allowed: true,
      rule: 'clean',
      action: 'allowed',
      messageKey: 'OK',
    };
  }

  private async handleViolation(
    text: string,
    context: ModerationContext,
    rule: string,
    category: string
  ): Promise<ModerationCheckResult> {
    const punishment = await applyViolationPenalty(context.userId);

    await logModerationEvent({
      userId: context.userId,
      message: text,
      rule: `${rule}:${category}`,
      action: punishment.action,
      ip: context.ip,
      device: context.device,
      metadata: { category, warningCount: punishment.warningCount },
    });

    return {
      allowed: false,
      rule,
      category,
      action: punishment.action,
      messageKey: 'MODERATION_VIOLATION',
      punishment: {
        warningCount: punishment.warningCount,
        muteUntil: punishment.muteUntil?.toISOString() ?? null,
        banUntil: punishment.banUntil?.toISOString() ?? null,
        isPermanentBan: punishment.isPermanentBan,
      },
    };
  }
}

export const moderationService = new ModerationService();

export async function reportUser(
  reporterId: string,
  reportedId: string,
  reason?: string
) {
  if (reporterId === reportedId) {
    throw new Error('CANNOT_REPORT_SELF');
  }

  const reported = await prisma.user.findUnique({ where: { id: reportedId } });
  if (!reported) throw new Error('USER_NOT_FOUND');

  try {
    await prisma.userReport.create({
      data: { reporterId, reportedId, reason: reason?.slice(0, 500) },
    });
  } catch {
    throw new Error('ALREADY_REPORTED');
  }

  const reportCount = await prisma.userReport.count({
    where: { reportedId },
  });

  const updated = await prisma.user.update({
    where: { id: reportedId },
    data: { reportCount },
  });

  if (reportCount >= REPORT_BAN_THRESHOLD) {
    await applyFiveHourBan(reportedId);
    await logModerationEvent({
      userId: reportedId,
      message: reason ?? '',
      rule: 'auto_ban:reports',
      action: 'banned',
      metadata: { reportCount, banHours: 5 },
    });
  }

  return updated;
}

export async function listReports(page = 1, limit = 30) {
  const skip = (page - 1) * limit;

  const grouped = await prisma.userReport.groupBy({
    by: ['reportedId'],
    _count: { reportedId: true },
    orderBy: { _count: { reportedId: 'desc' } },
    skip,
    take: limit,
  });

  const userIds = grouped.map((g) => g.reportedId);
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: {
      id: true,
      email: true,
      displayName: true,
      reportCount: true,
      isSuspended: true,
      suspendedAt: true,
    },
  });

  const reports = await prisma.userReport.findMany({
    where: { reportedId: { in: userIds } },
    orderBy: { createdAt: 'desc' },
    include: {
      reporter: { select: { displayName: true, email: true } },
    },
  });

  return {
    page,
    items: grouped.map((g) => ({
      reported: users.find((u) => u.id === g.reportedId),
      count: g._count.reportedId,
      reports: reports.filter((r) => r.reportedId === g.reportedId),
    })),
  };
}

export async function clearUserSuspension(userId: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { isSuspended: false, suspendedAt: null, isBanned: false },
  });
}
