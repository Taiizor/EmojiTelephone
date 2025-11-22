import { Server as SocketIOServer, Socket } from 'socket.io';
import { GameService } from './GameService';
import { GameStore } from '../store/GameStore';
import {
  ClientToServerEvents,
  ServerToClientEvents,
  RoomStateUpdate,
  PhaseChangedData,
  RevealStateData,
} from '@emoji-telephone/shared';

export class SocketService {
  private io: SocketIOServer<ClientToServerEvents, ServerToClientEvents>;
  private gameService: GameService;
  private store: GameStore;
  private playerSockets: Map<string, string> = new Map(); // playerId -> socketId
  private socketPlayers: Map<string, string> = new Map(); // socketId -> playerId
  private phaseTimers: Map<string, NodeJS.Timeout> = new Map();
  private revealIndices: Map<string, number> = new Map(); // roomId -> current slide index

  constructor(io: SocketIOServer, gameService: GameService, store: GameStore) {
    this.io = io;
    this.gameService = gameService;
    this.store = store;
    this.setupSocketHandlers();
  }

  private setupSocketHandlers() {
    this.io.on('connection', (socket: Socket) => {
      console.log('Client connected:', socket.id);

      socket.on('join_room', ({ roomCode, playerId }) => {
        this.handleJoinRoom(socket, roomCode, playerId);
      });

      socket.on('host_start_game', ({ roomId }) => {
        this.handleStartGame(socket, roomId);
      });

      socket.on('submit_text', ({ roundId, chainId, text }) => {
        this.handleSubmitText(socket, roundId, chainId, text);
      });

      socket.on('submit_emoji', ({ roundId, chainId, emojiString }) => {
        this.handleSubmitEmoji(socket, roundId, chainId, emojiString);
      });

      socket.on('submit_text_from_emoji', ({ roundId, chainId, text }) => {
        this.handleSubmitTextFromEmoji(socket, roundId, chainId, text);
      });

      socket.on('host_next_slide', ({ roomId }) => {
        this.handleNextSlide(socket, roomId);
      });

      socket.on('host_prev_slide', ({ roomId }) => {
        this.handlePrevSlide(socket, roomId);
      });

      socket.on('leave_room', ({ roomId, playerId }) => {
        this.handleLeaveRoom(socket, roomId, playerId);
      });

      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });
    });
  }

  private handleJoinRoom(socket: Socket, roomCode: string, playerId: string) {
    const player = this.store.getPlayer(playerId);
    const room = this.store.getRoomByCode(roomCode);

    if (!player || !room) {
      socket.emit('error', { code: 'ROOM_NOT_FOUND', message: 'Room or player not found' });
      return;
    }

    // Associate socket with player
    this.playerSockets.set(playerId, socket.id);
    this.socketPlayers.set(socket.id, playerId);

    // Join socket room
    socket.join(room.id);

    // Update player connection status
    player.connected = true;
    this.store.updatePlayer(player);

    // Send room state to the player
    this.sendRoomState(room.id);

    // Notify others about new player
    socket.to(room.id).emit('player_joined', player);
  }

  private handleStartGame(socket: Socket, roomId: string) {
    try {
      const playerId = this.socketPlayers.get(socket.id);
      if (!playerId) {
        socket.emit('error', { code: 'INVALID_REQUEST', message: 'Player not found' });
        return;
      }

      const round = this.gameService.startGame(roomId, playerId);

      // Notify all players
      this.io.to(roomId).emit('game_started', { roundId: round.id });
      
      // Send phase change
      const phaseData: PhaseChangedData = {
        phase: round.phase,
        phaseEndsAt: round.phaseEndsAt,
        roundId: round.id,
      };
      this.io.to(roomId).emit('phase_changed', phaseData);

      // Send room state
      this.sendRoomState(roomId);

      // Send assignments to each player
      const room = this.store.getRoom(roomId);
      if (room) {
        room.players.forEach(pid => {
          const assignment = this.gameService.getAssignmentForPlayer(pid, round.id);
          if (assignment) {
            const socketId = this.playerSockets.get(pid);
            if (socketId) {
              this.io.to(socketId).emit('assignment', {
                chainId: assignment.chainId,
                assignmentType: assignment.assignmentType,
                data: assignment.data,
              });
            }
          }
        });
      }

      // Start phase timer
      this.startPhaseTimer(roomId, round.id);
    } catch (error: any) {
      console.error('Error starting game:', error);
      socket.emit('error', { code: error.message || 'ERROR', message: 'Failed to start game' });
    }
  }

  private handleSubmitText(socket: Socket, roundId: string, chainId: string, text: string) {
    try {
      const playerId = this.socketPlayers.get(socket.id);
      if (!playerId) return;

      this.gameService.submitText(playerId, roundId, chainId, text);

      // Check if phase is complete
      if (this.gameService.checkPhaseCompletion(roundId)) {
        this.advanceToNextPhase(roundId);
      }
    } catch (error: any) {
      console.error('Error submitting text:', error);
      socket.emit('error', { code: error.message || 'ERROR', message: 'Failed to submit text' });
    }
  }

  private handleSubmitEmoji(socket: Socket, roundId: string, chainId: string, emojiString: string) {
    try {
      const playerId = this.socketPlayers.get(socket.id);
      if (!playerId) return;

      this.gameService.submitEmoji(playerId, roundId, chainId, emojiString);

      if (this.gameService.checkPhaseCompletion(roundId)) {
        this.advanceToNextPhase(roundId);
      }
    } catch (error: any) {
      console.error('Error submitting emoji:', error);
      socket.emit('error', { code: error.message || 'ERROR', message: 'Failed to submit emoji' });
    }
  }

  private handleSubmitTextFromEmoji(socket: Socket, roundId: string, chainId: string, text: string) {
    try {
      const playerId = this.socketPlayers.get(socket.id);
      if (!playerId) return;

      this.gameService.submitTextFromEmoji(playerId, roundId, chainId, text);

      if (this.gameService.checkPhaseCompletion(roundId)) {
        this.advanceToNextPhase(roundId);
      }
    } catch (error: any) {
      console.error('Error submitting text from emoji:', error);
      socket.emit('error', { code: error.message || 'ERROR', message: 'Failed to submit text' });
    }
  }

  private handleNextSlide(socket: Socket, roomId: string) {
    const playerId = this.socketPlayers.get(socket.id);
    const room = this.store.getRoom(roomId);

    if (!room || !playerId || room.hostId !== playerId) {
      socket.emit('error', { code: 'NOT_HOST', message: 'Only host can change slides' });
      return;
    }

    if (!room.currentRoundId) return;

    const revealData = this.gameService.getRevealData(room.currentRoundId);
    const currentIndex = this.revealIndices.get(roomId) || 0;
    const nextIndex = Math.min(currentIndex + 1, revealData.length - 1);
    
    this.revealIndices.set(roomId, nextIndex);
    this.sendRevealState(roomId, room.currentRoundId);
  }

  private handlePrevSlide(socket: Socket, roomId: string) {
    const playerId = this.socketPlayers.get(socket.id);
    const room = this.store.getRoom(roomId);

    if (!room || !playerId || room.hostId !== playerId) {
      socket.emit('error', { code: 'NOT_HOST', message: 'Only host can change slides' });
      return;
    }

    const currentIndex = this.revealIndices.get(roomId) || 0;
    const prevIndex = Math.max(currentIndex - 1, 0);
    
    this.revealIndices.set(roomId, prevIndex);
    
    if (room.currentRoundId) {
      this.sendRevealState(roomId, room.currentRoundId);
    }
  }

  private handleLeaveRoom(socket: Socket, roomId: string, playerId: string) {
    this.gameService.removePlayer(playerId);
    
    this.playerSockets.delete(playerId);
    this.socketPlayers.delete(socket.id);
    
    socket.leave(roomId);
    
    this.io.to(roomId).emit('player_left', { playerId });
    this.sendRoomState(roomId);
  }

  private handleDisconnect(socket: Socket) {
    const playerId = this.socketPlayers.get(socket.id);
    
    if (playerId) {
      const player = this.store.getPlayer(playerId);
      if (player) {
        player.connected = false;
        this.store.updatePlayer(player);
        
        // Could implement auto-removal after timeout
      }
      
      this.socketPlayers.delete(socket.id);
      this.playerSockets.delete(playerId);
    }
  }

  private sendRoomState(roomId: string) {
    const room = this.store.getRoom(roomId);
    if (!room) return;

    const players = this.store.getPlayersByRoom(roomId);
    const currentRound = room.currentRoundId ? this.store.getRound(room.currentRoundId) : undefined;

    const stateUpdate: RoomStateUpdate = {
      room,
      players,
      currentRound,
    };

    this.io.to(roomId).emit('room_state', stateUpdate);
  }

  private startPhaseTimer(roomId: string, roundId: string) {
    const round = this.store.getRound(roundId);
    if (!round) return;

    // Clear existing timer
    const existingTimer = this.phaseTimers.get(roundId);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    const duration = round.phaseEndsAt - Date.now();
    
    if (duration > 0) {
      const timer = setTimeout(() => {
        this.advanceToNextPhase(roundId);
      }, duration);

      this.phaseTimers.set(roundId, timer);
    }
  }

  private advanceToNextPhase(roundId: string) {
    const round = this.store.getRound(roundId);
    if (!round) return;

    const room = this.store.getRoom(round.roomId);
    if (!room) return;

    // Clear timer
    const timer = this.phaseTimers.get(roundId);
    if (timer) {
      clearTimeout(timer);
      this.phaseTimers.delete(roundId);
    }

    // Advance phase
    this.gameService.advancePhase(roundId);
    const updatedRound = this.store.getRound(roundId);
    if (!updatedRound) return;

    if (updatedRound.phase === 'reveal') {
      // Start reveal phase
      this.revealIndices.set(room.id, 0);
      this.sendRevealState(room.id, roundId);
    } else {
      // Send phase change
      const phaseData: PhaseChangedData = {
        phase: updatedRound.phase,
        phaseEndsAt: updatedRound.phaseEndsAt,
        roundId: updatedRound.id,
      };
      this.io.to(room.id).emit('phase_changed', phaseData);

      // Send new assignments
      room.players.forEach(pid => {
        const assignment = this.gameService.getAssignmentForPlayer(pid, roundId);
        if (assignment) {
          const socketId = this.playerSockets.get(pid);
          if (socketId) {
            this.io.to(socketId).emit('assignment', {
              chainId: assignment.chainId,
              assignmentType: assignment.assignmentType,
              data: assignment.data,
            });
          }
        }
      });

      // Start next phase timer
      this.startPhaseTimer(room.id, roundId);
    }

    // Send updated room state
    this.sendRoomState(room.id);
  }

  private sendRevealState(roomId: string, roundId: string) {
    const revealData = this.gameService.getRevealData(roundId);
    const currentIndex = this.revealIndices.get(roomId) || 0;

    if (revealData.length === 0) return;

    const revealState: RevealStateData = {
      currentSlideIndex: currentIndex,
      totalSlides: revealData.length,
      currentChainData: revealData[currentIndex],
    };

    this.io.to(roomId).emit('reveal_state', revealState);
  }
}
