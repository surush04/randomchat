import { prisma } from '../db';

import { disconnectUser } from '../chat/socket.handler';

import { ModerationAction } from './types';



export const VIOLATION_BAN_THRESHOLD = 5;

export const REPORT_BAN_THRESHOLD = 5;

export const TEMP_BAN_HOURS = 5;



function addHours(date: Date, hours: number) {

  return new Date(date.getTime() + hours * 3_600_000);

}



export interface PunishmentResult {

  action: ModerationAction;

  warningCount: number;

  muteUntil: Date | null;

  banUntil: Date | null;

  isPermanentBan: boolean;

  isBanned: boolean;

}



export async function applyFiveHourBan(userId: string): Promise<PunishmentResult> {

  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) throw new Error('USER_NOT_FOUND');



  const now = new Date();

  const banUntil = addHours(now, TEMP_BAN_HOURS);



  await prisma.user.update({

    where: { id: userId },

    data: {

      isBanned: true,

      banUntil,

      bannedAt: now,

      isPermanentBan: false,

      isSuspended: false,

      suspendedAt: null,

    },

  });



  disconnectUser(userId);



  return {

    action: 'banned',

    warningCount: user.warningCount,

    muteUntil: user.muteUntil,

    banUntil,

    isPermanentBan: false,

    isBanned: true,

  };

}



export async function applyViolationPenalty(userId: string): Promise<PunishmentResult> {

  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) throw new Error('USER_NOT_FOUND');



  const warningCount = user.warningCount + 1;



  if (warningCount < VIOLATION_BAN_THRESHOLD) {

    await prisma.user.update({

      where: { id: userId },

      data: { warningCount },

    });



    return {

      action: 'warned',

      warningCount,

      muteUntil: user.muteUntil,

      banUntil: user.banUntil,

      isPermanentBan: user.isPermanentBan,

      isBanned: isCurrentlyBanned(user),

    };

  }



  await prisma.user.update({

    where: { id: userId },

    data: { warningCount },

  });



  return applyFiveHourBan(userId);

}



export async function clearUserMute(userId: string) {

  return prisma.user.update({

    where: { id: userId },

    data: { muteUntil: null },

  });

}



export async function clearUserBan(userId: string) {

  return prisma.user.update({

    where: { id: userId },

    data: {

      isBanned: false,

      banUntil: null,

      isPermanentBan: false,

      bannedAt: null,

      isSuspended: false,

      suspendedAt: null,

    },

  });

}



export async function resetUserWarnings(userId: string) {

  return prisma.user.update({

    where: { id: userId },

    data: { warningCount: 0 },

  });

}



export function isCurrentlyMuted(muteUntil: Date | null | undefined): boolean {

  if (!muteUntil) return false;

  return muteUntil.getTime() > Date.now();

}



export function isCurrentlyBanned(user: {

  isBanned: boolean;

  banUntil: Date | null;

  isPermanentBan: boolean;

}): boolean {

  if (user.isPermanentBan) return true;

  if (!user.isBanned) return false;

  if (!user.banUntil) return true;

  return user.banUntil.getTime() > Date.now();

}



export async function expireTemporaryRestrictions(userId: string) {

  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user || user.isPermanentBan) return user;



  const now = Date.now();

  const updates: Record<string, unknown> = {};



  if (user.muteUntil && user.muteUntil.getTime() <= now) {

    updates.muteUntil = null;

  }



  if (user.banUntil && user.banUntil.getTime() <= now && !user.isPermanentBan) {

    updates.banUntil = null;

    updates.isBanned = false;

    updates.bannedAt = null;

    updates.isSuspended = false;

    updates.suspendedAt = null;

  }



  if (Object.keys(updates).length === 0) return user;



  return prisma.user.update({ where: { id: userId }, data: updates });

}

