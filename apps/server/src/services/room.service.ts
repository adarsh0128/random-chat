import crypto from 'crypto';

export interface RoomRecord {
  roomId: string;
  roomRef: string;
  participants: [string, string];
  createdAt: number;
}

class RoomService {
  private rooms = new Map<string, RoomRecord>();

  createRoom(sessionIdA: string, sessionIdB: string): RoomRecord {
    if (sessionIdA === sessionIdB) {
      throw new Error('Cannot create a room with the same session');
    }

    const roomId = crypto.randomUUID();
    const roomRef = crypto.randomBytes(8).toString('hex');
    const room: RoomRecord = {
      roomId,
      roomRef,
      participants: [sessionIdA, sessionIdB],
      createdAt: Date.now(),
    };

    this.rooms.set(roomId, room);
    return room;
  }

  getRoom(roomId: string): RoomRecord | undefined {
    return this.rooms.get(roomId);
  }

  isParticipant(roomId: string, sessionId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;
    return room.participants[0] === sessionId || room.participants[1] === sessionId;
  }

  getPartnerSessionId(roomId: string, sessionId: string): string | undefined {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;
    if (room.participants[0] === sessionId) return room.participants[1];
    if (room.participants[1] === sessionId) return room.participants[0];
    return undefined;
  }

  destroyRoom(roomId: string): RoomRecord | undefined {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;
    this.rooms.delete(roomId);
    return room;
  }

  getAllRooms(): RoomRecord[] {
    return Array.from(this.rooms.values());
  }

  getActiveRoomCount(): number {
    return this.rooms.size;
  }

  clearAll(): void {
    this.rooms.clear();
  }
}

export const roomService = new RoomService();
