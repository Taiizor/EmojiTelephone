import { Room, Player, Round, Chain } from '@emoji-telephone/shared';

/**
 * In-memory store for game data
 * In production, this would be replaced with Redis or another persistent store
 */
export class GameStore {
  private rooms: Map<string, Room> = new Map();
  private roomsByCode: Map<string, string> = new Map(); // code -> roomId
  private players: Map<string, Player> = new Map();
  private rounds: Map<string, Round> = new Map();
  private chains: Map<string, Chain> = new Map();

  // Room operations
  createRoom(room: Room): void {
    this.rooms.set(room.id, room);
    this.roomsByCode.set(room.code, room.id);
  }

  getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  getRoomByCode(code: string): Room | undefined {
    const roomId = this.roomsByCode.get(code);
    return roomId ? this.rooms.get(roomId) : undefined;
  }

  updateRoom(room: Room): void {
    this.rooms.set(room.id, room);
  }

  deleteRoom(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (room) {
      this.roomsByCode.delete(room.code);
      this.rooms.delete(roomId);
    }
  }

  getAllRooms(): Room[] {
    return Array.from(this.rooms.values());
  }

  // Player operations
  createPlayer(player: Player): void {
    this.players.set(player.id, player);
  }

  getPlayer(playerId: string): Player | undefined {
    return this.players.get(playerId);
  }

  updatePlayer(player: Player): void {
    this.players.set(player.id, player);
  }

  deletePlayer(playerId: string): void {
    this.players.delete(playerId);
  }

  getPlayersByRoom(roomId: string): Player[] {
    return Array.from(this.players.values()).filter(p => p.roomId === roomId);
  }

  // Round operations
  createRound(round: Round): void {
    this.rounds.set(round.id, round);
  }

  getRound(roundId: string): Round | undefined {
    return this.rounds.get(roundId);
  }

  updateRound(round: Round): void {
    this.rounds.set(round.id, round);
  }

  deleteRound(roundId: string): void {
    this.rounds.delete(roundId);
  }

  // Chain operations
  createChain(chain: Chain): void {
    this.chains.set(chain.id, chain);
  }

  getChain(chainId: string): Chain | undefined {
    return this.chains.get(chainId);
  }

  updateChain(chain: Chain): void {
    this.chains.set(chain.id, chain);
  }

  deleteChain(chainId: string): void {
    this.chains.delete(chainId);
  }

  getChainsByRound(roundId: string): Chain[] {
    return Array.from(this.chains.values()).filter(c => c.roundId === roundId);
  }

  getChainsByRoom(roomId: string): Chain[] {
    return Array.from(this.chains.values()).filter(c => c.roomId === roomId);
  }

  // Cleanup operations
  cleanupRoom(roomId: string): void {
    // Delete all players in the room
    const players = this.getPlayersByRoom(roomId);
    players.forEach(p => this.deletePlayer(p.id));

    // Delete all chains in the room
    const chains = this.getChainsByRoom(roomId);
    chains.forEach(c => this.deleteChain(c.id));

    // Delete all rounds in the room (if we track them)
    const room = this.getRoom(roomId);
    if (room?.currentRoundId) {
      this.deleteRound(room.currentRoundId);
    }

    // Delete the room itself
    this.deleteRoom(roomId);
  }
}
