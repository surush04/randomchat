import { Server, Socket } from 'socket.io';
import { getUserById, verifyToken } from '../auth/auth.service';
import { Matchmaker } from './matchmaker';

const matchmaker = new Matchmaker();

export function setupSocketHandlers(io: Server) {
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

    socket.data.user = user;
    next();
  });

  io.on('connection', (socket: Socket) => {
    const user = socket.data.user;

    socket.emit('connected', {
      user,
      queueSize: matchmaker.getQueueSize(),
    });

    socket.on('find_partner', () => {
      const session = matchmaker.joinQueue(socket.id, user);

      if (!session) {
        socket.emit('searching', { queueSize: matchmaker.getQueueSize() });
        return;
      }

      const isUser1 = session.user1.socketId === socket.id;
      const partner = isUser1 ? session.user2 : session.user1;

      io.to(session.user1.socketId).emit('matched', {
        roomId: session.roomId,
        partner: {
          displayName: session.user2.user.displayName,
        },
      });

      io.to(session.user2.socketId).emit('matched', {
        roomId: session.roomId,
        partner: {
          displayName: session.user1.user.displayName,
        },
      });
    });

    socket.on('send_message', (data: { text: string }) => {
      const text = data?.text?.trim();
      if (!text || text.length > 1000) return;

      const partnerSocketId = matchmaker.getPartnerSocketId(socket.id);
      if (!partnerSocketId) return;

      io.to(partnerSocketId).emit('message', {
        text,
        from: user.displayName,
        timestamp: Date.now(),
      });
    });

    socket.on('next_partner', () => {
      handleDisconnect(socket, io, true);
      socket.emit('searching', { queueSize: matchmaker.getQueueSize() });
      const session = matchmaker.joinQueue(socket.id, user);
      if (session) {
        io.to(session.user1.socketId).emit('matched', {
          roomId: session.roomId,
          partner: { displayName: session.user2.user.displayName },
        });
        io.to(session.user2.socketId).emit('matched', {
          roomId: session.roomId,
          partner: { displayName: session.user1.user.displayName },
        });
      }
    });

    socket.on('stop_search', () => {
      matchmaker.leave(socket.id);
      socket.emit('stopped');
    });

    socket.on('disconnect', () => {
      handleDisconnect(socket, io, false);
    });
  });
}

function handleDisconnect(socket: Socket, io: Server, notifyPartner: boolean) {
  const result = matchmaker.leave(socket.id);
  if (result && notifyPartner) {
    io.to(result.partnerSocketId).emit('partner_left');
  } else if (result) {
    io.to(result.partnerSocketId).emit('partner_disconnected');
  }
}
