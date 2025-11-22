import { nanoid } from 'nanoid';
import {
  Room,
  Player,
  Round,
  Chain,
  ChainStep,
  Phase,
  DEFAULT_ROOM_SETTINGS,
  MIN_PLAYERS,
  ERROR_CODES,
  ChainRevealData,
} from '@emoji-telephone/shared';
import { GameStore } from '../store/GameStore';
import { generateRoomCode } from '../utils/roomCode';

export class GameService {
  private store: GameStore;
  private phaseTimers: Map<string, NodeJS.Timeout> = new Map();

  constructor(store: GameStore) {
    this.store = store;
  }

  createRoom(nickname: string): { room: Room; player: Player } {
    const roomId = nanoid();
    const playerId = nanoid();
    const code = this.generateUniqueRoomCode();

    const room: Room = {
      id: roomId,
      code,
      hostId: playerId,
      status: 'lobby',
      settings: { ...DEFAULT_ROOM_SETTINGS },
      players: [playerId],
      createdAt: Date.now(),
    };

    const player: Player = {
      id: playerId,
      roomId,
      nickname,
      isHost: true,
      connected: true,
    };

    this.store.createRoom(room);
    this.store.createPlayer(player);

    return { room, player };
  }

  joinRoom(roomCode: string, nickname: string): { room: Room; player: Player } {
    const room = this.store.getRoomByCode(roomCode);
    
    if (!room) {
      throw new Error(ERROR_CODES.ROOM_NOT_FOUND);
    }

    if (room.status !== 'lobby') {
      throw new Error(ERROR_CODES.GAME_IN_PROGRESS);
    }

    if (room.players.length >= room.settings.maxPlayers) {
      throw new Error(ERROR_CODES.ROOM_FULL);
    }

    const playerId = nanoid();
    const player: Player = {
      id: playerId,
      roomId: room.id,
      nickname,
      isHost: false,
      connected: true,
    };

    room.players.push(playerId);
    this.store.updateRoom(room);
    this.store.createPlayer(player);

    return { room, player };
  }

  startGame(roomId: string, hostId: string): Round {
    const room = this.store.getRoom(roomId);
    
    if (!room) {
      throw new Error(ERROR_CODES.ROOM_NOT_FOUND);
    }

    if (room.hostId !== hostId) {
      throw new Error(ERROR_CODES.NOT_HOST);
    }

    if (room.players.length < MIN_PLAYERS) {
      console.error(`Cannot start game: Room ${room.code} has ${room.players.length} players, need at least ${MIN_PLAYERS}`);
      throw new Error(ERROR_CODES.NOT_ENOUGH_PLAYERS);
    }

    // Create initial round
    const roundId = nanoid();
    const round: Round = {
      id: roundId,
      roomId,
      phase: 'write_text',
      phaseStartedAt: Date.now(),
      phaseEndsAt: Date.now() + room.settings.phaseDurationSeconds * 1000,
      chains: [],
    };

    // Create initial chains (one per player)
    room.players.forEach(playerId => {
      const chainId = nanoid();
      const chain: Chain = {
        id: chainId,
        roomId,
        roundId,
        originPlayerId: playerId,
        originText: '',
        steps: [],
        currentAssignedPlayerId: playerId,
      };
      this.store.createChain(chain);
      round.chains.push(chainId);
    });

    room.status = 'in_round';
    room.currentRoundId = roundId;
    this.store.updateRoom(room);
    this.store.createRound(round);

    return round;
  }

  submitText(playerId: string, roundId: string, chainId: string, text: string): void {
    const round = this.store.getRound(roundId);
    const chain = this.store.getChain(chainId);
    const player = this.store.getPlayer(playerId);

    if (!round || !chain || !player) {
      throw new Error(ERROR_CODES.INVALID_INPUT);
    }

    if (round.phase !== 'write_text') {
      throw new Error(ERROR_CODES.INVALID_PHASE);
    }

    if (chain.currentAssignedPlayerId !== playerId) {
      throw new Error(ERROR_CODES.INVALID_INPUT);
    }

    // Check if already submitted
    const existingStep = chain.steps.find(s => s.playerId === playerId && s.type === 'text');
    if (existingStep) {
      throw new Error(ERROR_CODES.ALREADY_SUBMITTED);
    }

    // Store the original text
    chain.originText = text;
    chain.steps.push({
      stepOrder: 0,
      type: 'text',
      playerId,
      value: text,
      submittedAt: Date.now(),
    });

    this.store.updateChain(chain);
  }

  submitEmoji(playerId: string, roundId: string, chainId: string, emojiString: string): void {
    const round = this.store.getRound(roundId);
    const chain = this.store.getChain(chainId);

    if (!round || !chain) {
      throw new Error(ERROR_CODES.INVALID_INPUT);
    }

    if (round.phase !== 'text_to_emoji') {
      throw new Error(ERROR_CODES.INVALID_PHASE);
    }

    if (chain.currentAssignedPlayerId !== playerId) {
      throw new Error(ERROR_CODES.INVALID_INPUT);
    }

    const existingStep = chain.steps.find(s => s.playerId === playerId && s.type === 'emoji');
    if (existingStep) {
      throw new Error(ERROR_CODES.ALREADY_SUBMITTED);
    }

    chain.steps.push({
      stepOrder: 1,
      type: 'emoji',
      playerId,
      value: emojiString,
      submittedAt: Date.now(),
    });

    this.store.updateChain(chain);
  }

  submitTextFromEmoji(playerId: string, roundId: string, chainId: string, text: string): void {
    const round = this.store.getRound(roundId);
    const chain = this.store.getChain(chainId);

    if (!round || !chain) {
      throw new Error(ERROR_CODES.INVALID_INPUT);
    }

    if (round.phase !== 'emoji_to_text') {
      throw new Error(ERROR_CODES.INVALID_PHASE);
    }

    if (chain.currentAssignedPlayerId !== playerId) {
      throw new Error(ERROR_CODES.INVALID_INPUT);
    }

    const existingStep = chain.steps.find(
      s => s.playerId === playerId && s.type === 'text' && s.stepOrder === 2
    );
    if (existingStep) {
      throw new Error(ERROR_CODES.ALREADY_SUBMITTED);
    }

    chain.steps.push({
      stepOrder: 2,
      type: 'text',
      playerId,
      value: text,
      submittedAt: Date.now(),
    });

    this.store.updateChain(chain);
  }

  advancePhase(roundId: string): void {
    const round = this.store.getRound(roundId);
    
    if (!round) {
      throw new Error(ERROR_CODES.INVALID_INPUT);
    }

    const room = this.store.getRoom(round.roomId);
    if (!room) {
      throw new Error(ERROR_CODES.ROOM_NOT_FOUND);
    }

    const nextPhase = this.getNextPhase(round.phase);
    
    if (nextPhase === 'reveal') {
      // Transition to reveal phase
      round.phase = 'reveal';
      round.phaseEndsAt = 0; // No timeout for reveal
      room.status = 'reveal';
      this.store.updateRoom(room);
    } else {
      // Transition to next phase and reassign chains
      round.phase = nextPhase;
      round.phaseStartedAt = Date.now();
      round.phaseEndsAt = Date.now() + room.settings.phaseDurationSeconds * 1000;
      
      this.reassignChains(round, nextPhase);
    }

    this.store.updateRound(round);
  }

  private reassignChains(round: Round, phase: Phase): void {
    const chains = this.store.getChainsByRound(round.id);
    const room = this.store.getRoom(round.roomId);
    
    if (!room) return;

    // Shuffle and assign chains to different players
    const availablePlayers = [...room.players];
    
    chains.forEach(chain => {
      // Filter out the origin player and any player who has already worked on this chain
      const usedPlayerIds = new Set([
        chain.originPlayerId,
        ...chain.steps.map(s => s.playerId)
      ]);
      
      const eligiblePlayers = availablePlayers.filter(pid => !usedPlayerIds.has(pid));
      
      if (eligiblePlayers.length > 0) {
        // Randomly assign to an eligible player
        const randomIndex = Math.floor(Math.random() * eligiblePlayers.length);
        chain.currentAssignedPlayerId = eligiblePlayers[randomIndex];
      } else {
        // Fallback: assign to any player (shouldn't happen with proper player counts)
        const randomIndex = Math.floor(Math.random() * availablePlayers.length);
        chain.currentAssignedPlayerId = availablePlayers[randomIndex];
      }
      
      this.store.updateChain(chain);
    });
  }

  getAssignmentForPlayer(playerId: string, roundId: string): { chainId: string; assignmentType: 'text' | 'emoji'; data: string } | null {
    const round = this.store.getRound(roundId);
    if (!round) return null;

    const chains = this.store.getChainsByRound(roundId);
    const assignedChain = chains.find(c => c.currentAssignedPlayerId === playerId);

    if (!assignedChain) return null;

    if (round.phase === 'write_text') {
      return {
        chainId: assignedChain.id,
        assignmentType: 'text',
        data: '',
      };
    } else if (round.phase === 'text_to_emoji') {
      return {
        chainId: assignedChain.id,
        assignmentType: 'text',
        data: assignedChain.originText,
      };
    } else if (round.phase === 'emoji_to_text') {
      const emojiStep = assignedChain.steps.find(s => s.type === 'emoji');
      return {
        chainId: assignedChain.id,
        assignmentType: 'emoji',
        data: emojiStep?.value || '',
      };
    }

    return null;
  }

  getRevealData(roundId: string): ChainRevealData[] {
    const chains = this.store.getChainsByRound(roundId);
    const revealData: ChainRevealData[] = [];

    for (const chain of chains) {
      const originPlayer = this.store.getPlayer(chain.originPlayerId);
      const emojiStep = chain.steps.find(s => s.type === 'emoji');
      const finalTextStep = chain.steps.find(s => s.type === 'text' && s.stepOrder === 2);
      
      const emojiPlayer = emojiStep ? this.store.getPlayer(emojiStep.playerId) : null;
      const finalPlayer = finalTextStep ? this.store.getPlayer(finalTextStep.playerId) : null;

      revealData.push({
        chainId: chain.id,
        originalText: chain.originText,
        originalPlayerNickname: originPlayer?.nickname || 'Unknown',
        emojiString: emojiStep?.value || '❓',
        emojiPlayerNickname: emojiPlayer?.nickname || 'Unknown',
        finalText: finalTextStep?.value || '[Not submitted]',
        finalPlayerNickname: finalPlayer?.nickname || 'Unknown',
      });
    }

    return revealData;
  }

  removePlayer(playerId: string): void {
    const player = this.store.getPlayer(playerId);
    if (!player) return;

    const room = this.store.getRoom(player.roomId);
    if (!room) return;

    // Remove player from room
    room.players = room.players.filter(pid => pid !== playerId);

    // If host left, assign new host
    if (room.hostId === playerId && room.players.length > 0) {
      room.hostId = room.players[0];
      const newHost = this.store.getPlayer(room.players[0]);
      if (newHost) {
        newHost.isHost = true;
        this.store.updatePlayer(newHost);
      }
    }

    // If no players left, clean up room
    if (room.players.length === 0) {
      this.store.cleanupRoom(room.id);
    } else {
      this.store.updateRoom(room);
    }

    this.store.deletePlayer(playerId);
  }

  private getNextPhase(currentPhase: Phase): Phase {
    const phaseOrder: Phase[] = ['write_text', 'text_to_emoji', 'emoji_to_text', 'reveal'];
    const currentIndex = phaseOrder.indexOf(currentPhase);
    return phaseOrder[currentIndex + 1] || 'reveal';
  }

  private generateUniqueRoomCode(): string {
    let code = generateRoomCode();
    let attempts = 0;
    
    while (this.store.getRoomByCode(code) && attempts < 10) {
      code = generateRoomCode();
      attempts++;
    }
    
    return code;
  }

  checkPhaseCompletion(roundId: string): boolean {
    const round = this.store.getRound(roundId);
    if (!round) return false;

    const chains = this.store.getChainsByRound(roundId);
    
    if (round.phase === 'write_text') {
      return chains.every(c => c.originText !== '');
    } else if (round.phase === 'text_to_emoji') {
      return chains.every(c => c.steps.some(s => s.type === 'emoji'));
    } else if (round.phase === 'emoji_to_text') {
      return chains.every(c => c.steps.some(s => s.type === 'text' && s.stepOrder === 2));
    }

    return false;
  }
}
