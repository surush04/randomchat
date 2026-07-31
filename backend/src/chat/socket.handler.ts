import { Server, Socket } from 'socket.io';
import { randomUUID } from 'crypto';
import { AuthUser, getUserById, verifyToken } from '../auth/auth.service';
import { ChatSession, Matchmaker } from './matchmaker';
import { moderationService, reportUser } from '../moderation/moderation.service';
import { isCurrentlyBanned, isCurrentlyMuted } from '../moderation/punishment.service';
import { prisma } from '../db';

const matchmaker = new Matchmaker();
const userSockets = new Map<string, Set<string>>();
let ioServer: Server | null = null;

export function getLiveStats() {
  return {
    onlineUsers: userSockets.size,
    queueSize: matchmaker.getQueueSize(),
    activeSessions: matchmaker.getActiveSessionCount(),
  };
}

export function disconnectUser(userId: string) {
  if (!ioServer) return;

  const socketIds = userSockets.get(userId);
  if (!socketIds) return;

  for (const socketId of socketIds) {
    const socket = ioServer.sockets.sockets.get(socketId);
    if (socket) {
      matchmaker.leave(socketId);
      socket.disconnect(true);
    }
  }
}

function trackSocket(userId: string, socketId: string) {
  const existing = userSockets.get(userId);
  if (existing) {
    existing.add(socketId);
  } else {
    userSockets.set(userId, new Set([socketId]));
  }
}

function untrackSocket(userId: string, socketId: string) {
  const existing = userSockets.get(userId);
  if (!existing) return;
  existing.delete(socketId);
  if (existing.size === 0) {
    userSockets.delete(userId);
  }
}

function emitMatched(io: Server, session: ChatSession) {
  io.to(session.user1.socketId).emit('matched', {
    roomId: session.roomId,
    partner: {
      id: session.user2.user.id,
      displayName: session.user2.user.displayName,
    },
  });
  io.to(session.user2.socketId).emit('matched', {
    roomId: session.roomId,
    partner: {
      id: session.user1.user.id,
      displayName: session.user1.user.displayName,
    },
  });
}

function getClientMeta(socket: Socket) {
  const forwarded = socket.handshake.headers['x-forwarded-for'];
  const ip = typeof forwarded === 'string'
    ? forwarded.split(',')[0].trim()
    : socket.handshake.address;
  const device =
    (socket.handshake.auth?.device as string | undefined) ||
    (socket.handshake.headers['user-agent'] as string | undefined) ||
    'unknown';
  return { ip, device };
}

function startSearching(io: Server, socketId: string, user: AuthUser) {
  const socket = io.sockets.sockets.get(socketId);
  if (!socket) return;

  socket.emit('searching', { queueSize: matchmaker.getQueueSize() });
  const session = matchmaker.joinQueue(socketId, user);
  if (session) {
    emitMatched(io, session);
  }
}

function getPartnerUser(session: ChatSession, socketId: string): AuthUser {
  return session.user1.socketId === socketId
    ? session.user2.user
    : session.user1.user;
}

export function setupSocketHandlers(io: Server) {
  ioServer = io;

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;
    if (!token) {
      return next(new Error('AUTH_REQUIRED'));
    }

    const payload = verifyToken(token);
    if (!payload) {
      return next(new Error('INVALID_TOKEN'));
    }

    const user = await getUserById(payload.userId);
    if (!user) {
      return next(new Error('USER_NOT_FOUND'));
    }

    if (user.isSuspended) {
      return next(new Error('USER_SUSPENDED'));
    }

    if (
      isCurrentlyBanned({
        isBanned: !!user.isBanned,
        banUntil: user.banUntil ? new Date(user.banUntil) : null,
        isPermanentBan: !!user.isPermanentBan,
      })
    ) {
      return next(new Error('BANNED'));
    }

    socket.data.user = user;
    next();
  });

  io.on('connection', (socket: Socket) => {
    const user = socket.data.user as AuthUser;
    trackSocket(user.id, socket.id);

    socket.emit('connected', {
      user,
      queueSize: matchmaker.getQueueSize(),
    });

    socket.on('find_partner', async () => {
      try {
        await moderationService.ensureUserAccess(user.id);
      } catch (err) {
        const code = err instanceof Error ? err.message : 'ACCESS_DENIED';
        socket.emit('access_error', { code });
        return;
      }
      startSearching(io, socket.id, user);
    });

    socket.on('send_message', async (data: { text: string }) => {
      const text = data?.text?.trim();
      if (!text || text.length > 1000) return;

      const partnerSocketId = matchmaker.getPartnerSocketId(socket.id);
      if (!partnerSocketId) return;

      const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
      if (!dbUser) return;

      if (isCurrentlyMuted(dbUser.muteUntil)) {
        socket.emit('moderation_error', {
          code: 'USER_MUTED',
          messageKey: 'USER_MUTED',
          muteUntil: dbUser.muteUntil?.toISOString() ?? null,
        });
        return;
      }

      const meta = getClientMeta(socket);
      const result = await moderationService.checkMessage(text, {
        userId: user.id,
        ip: meta.ip,
        device: meta.device,
      });

      if (!result.allowed) {
        socket.emit('moderation_error', {
          code: result.messageKey,
          messageKey: result.messageKey,
          rule: result.rule,
          action: result.action,
          punishment: result.punishment,
        });
        return;
      }

      const messageId = randomUUID();
      io.to(partnerSocketId).emit('message', {
        id: messageId,
        text,
        from: user.displayName,
        timestamp: Date.now(),
      });

      socket.emit('message_sent', {
        id: messageId,
        text,
        timestamp: Date.now(),
      });
    });

    socket.on('message_seen', (data: { messageId?: string }) => {
      const messageId = data?.messageId;
      if (!messageId) return;

      const partnerSocketId = matchmaker.getPartnerSocketId(socket.id);
      if (!partnerSocketId) return;

      io.to(partnerSocketId).emit('message_read', { messageId });
    });

    socket.on('report_partner', async (data: { reason?: string }) => {
      const partnerId = matchmaker.getPartnerUserId(socket.id);
      if (!partnerId) return;

      try {
        await reportUser(user.id, partnerId, data?.reason);
        socket.emit('report_sent', { ok: true });
      } catch (err) {
        const code = err instanceof Error ? err.message : 'REPORT_FAILED';
        socket.emit('report_error', { code });
      }
    });

    socket.on('next_partner', async () => {
      try {
        await moderationService.ensureUserAccess(user.id);
      } catch (err) {
        const code = err instanceof Error ? err.message : 'ACCESS_DENIED';
        socket.emit('access_error', { code });
        return;
      }
      const result = matchmaker.leave(socket.id);
      if (result) {
        startSearching(io, result.partnerSocketId, getPartnerUser(result.session, socket.id));
      }
      startSearching(io, socket.id, user);
    });

    socket.on('stop_search', () => {
      const result = matchmaker.leave(socket.id);
      if (result) {
        startSearching(io, result.partnerSocketId, getPartnerUser(result.session, socket.id));
      }
      socket.emit('stopped');
    });

    socket.on('disconnect', () => {
      untrackSocket(user.id, socket.id);
      const result = matchmaker.leave(socket.id);
      if (result) {
        startSearching(io, result.partnerSocketId, getPartnerUser(result.session, socket.id));
      }
    });
  });
}
