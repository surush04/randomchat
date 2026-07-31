import { AuthUser } from '../auth/auth.service';

export interface ChatSession {
  roomId: string;
  user1: { socketId: string; user: AuthUser };
  user2: { socketId: string; user: AuthUser };
}

interface QueueEntry {
  socketId: string;
  user: AuthUser;
}

function isCompatible(a: AuthUser, b: AuthUser): boolean {
  if (!a.gender || !b.gender || a.age == null || b.age == null) {
    return false;
  }

  const aWantsB =
    a.searchGender === 'any' || a.searchGender === b.gender;
  const bWantsA =
    b.searchGender === 'any' || b.searchGender === a.gender;

  const aMin = a.searchAgeMin ?? 13;
  const aMax = a.searchAgeMax ?? 99;
  const bMin = b.searchAgeMin ?? 13;
  const bMax = b.searchAgeMax ?? 99;

  const aAgeOk = b.age >= aMin && b.age <= aMax;
  const bAgeOk = a.age >= bMin && a.age <= bMax;

  return aWantsB && bWantsA && aAgeOk && bAgeOk;
}

export class Matchmaker {
  private queue: QueueEntry[] = [];
  private sessions = new Map<string, ChatSession>();
  private socketToRoom = new Map<string, string>();

  joinQueue(socketId: string, user: AuthUser): ChatSession | null {
    const existingRoom = this.socketToRoom.get(socketId);
    if (existingRoom) {
      return this.sessions.get(existingRoom) || null;
    }

    const alreadyInQueue = this.queue.some((e) => e.socketId === socketId);
    if (alreadyInQueue) return null;

    const matchIndex = this.queue.findIndex((entry) =>
      isCompatible(user, entry.user)
    );

    if (matchIndex === -1) {
      this.queue.push({ socketId, user });
      return null;
    }

    const partner = this.queue.splice(matchIndex, 1)[0];
    const roomId = `room_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const session: ChatSession = {
      roomId,
      user1: partner,
      user2: { socketId, user },
    };

    this.sessions.set(roomId, session);
    this.socketToRoom.set(partner.socketId, roomId);
    this.socketToRoom.set(socketId, roomId);

    return session;
  }

  leave(socketId: string): { session: ChatSession; partnerSocketId: string } | null {
    const roomId = this.socketToRoom.get(socketId);
    if (!roomId) {
      this.queue = this.queue.filter((e) => e.socketId !== socketId);
      return null;
    }

    const session = this.sessions.get(roomId);
    if (!session) {
      this.socketToRoom.delete(socketId);
      return null;
    }

    const partnerSocketId =
      session.user1.socketId === socketId
        ? session.user2.socketId
        : session.user1.socketId;

    this.sessions.delete(roomId);
    this.socketToRoom.delete(session.user1.socketId);
    this.socketToRoom.delete(session.user2.socketId);

    return { session, partnerSocketId };
  }

  getPartnerSocketId(socketId: string): string | null {
    const roomId = this.socketToRoom.get(socketId);
    if (!roomId) return null;

    const session = this.sessions.get(roomId);
    if (!session) return null;

    return session.user1.socketId === socketId
      ? session.user2.socketId
      : session.user1.socketId;
  }

  getPartnerUserId(socketId: string): string | null {
    const roomId = this.socketToRoom.get(socketId);
    if (!roomId) return null;

    const session = this.sessions.get(roomId);
    if (!session) return null;

    return session.user1.socketId === socketId
      ? session.user2.user.id
      : session.user1.user.id;
  }

  getQueueSize(): number {
    return this.queue.length;
  }

  getActiveSessionCount(): number {
    return this.sessions.size;
  }
}
