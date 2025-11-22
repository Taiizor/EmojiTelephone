/**
 * Shared types for Emoji Telephone game
 */

export type Phase = 'write_text' | 'text_to_emoji' | 'emoji_to_text' | 'reveal';

export type RoomStatus = 'lobby' | 'in_round' | 'reveal';

export interface Player {
  id: string;
  roomId: string;
  nickname: string;
  isHost: boolean;
  connected: boolean;
}

export interface RoomSettings {
  maxPlayers: number;
  emojiLimit: number;
  textMaxLength: number;
  phaseDurationSeconds: number;
}

export interface Room {
  id: string;
  code: string;
  hostId: string;
  status: RoomStatus;
  settings: RoomSettings;
  players: string[];        // playerIds
  currentRoundId?: string;
  createdAt: number;
}

export interface Round {
  id: string;
  roomId: string;
  phase: Phase;
  phaseEndsAt: number;      // timestamp (ms)
  chains: string[];         // chainIds
  phaseStartedAt: number;   // timestamp (ms)
}

export interface ChainStep {
  stepOrder: number;
  type: 'text' | 'emoji';
  playerId: string;
  value: string;            // text or emoji string
  submittedAt?: number;     // timestamp (ms)
}

export interface Chain {
  id: string;
  roomId: string;
  roundId: string;
  originPlayerId: string;
  originText: string;
  steps: ChainStep[];
  currentAssignedPlayerId?: string;
}

// Client to Server Events
export interface ClientToServerEvents {
  join_room: (data: { roomCode: string; playerId: string }) => void;
  submit_text: (data: { roundId: string; chainId: string; text: string }) => void;
  submit_emoji: (data: { roundId: string; chainId: string; emojiString: string }) => void;
  submit_text_from_emoji: (data: { roundId: string; chainId: string; text: string }) => void;
  host_start_game: (data: { roomId: string }) => void;
  host_next_slide: (data: { roomId: string }) => void;
  host_prev_slide: (data: { roomId: string }) => void;
  leave_room: (data: { roomId: string; playerId: string }) => void;
  disconnect: () => void;
}

// Server to Client Events
export interface ServerToClientEvents {
  room_state: (data: RoomStateUpdate) => void;
  phase_changed: (data: PhaseChangedData) => void;
  assignment: (data: AssignmentData) => void;
  reveal_state: (data: RevealStateData) => void;
  error: (data: ErrorData) => void;
  player_joined: (data: Player) => void;
  player_left: (data: { playerId: string }) => void;
  game_started: (data: { roundId: string }) => void;
}

export interface RoomStateUpdate {
  room: Room;
  players: Player[];
  currentRound?: Round;
}

export interface PhaseChangedData {
  phase: Phase;
  phaseEndsAt: number;
  roundId: string;
}

export interface AssignmentData {
  chainId: string;
  assignmentType: 'text' | 'emoji';
  data: string;  // the text or emoji string to work with
}

export interface RevealStateData {
  currentSlideIndex: number;
  totalSlides: number;
  currentChainData: ChainRevealData;
}

export interface ChainRevealData {
  chainId: string;
  originalText: string;
  originalPlayerNickname: string;
  emojiString: string;
  emojiPlayerNickname: string;
  finalText: string;
  finalPlayerNickname: string;
}

export interface ErrorData {
  code: string;
  message: string;
}

// REST API Types
export interface CreateRoomRequest {
  nickname: string;
}

export interface CreateRoomResponse {
  roomCode: string;
  playerId: string;
  room: Room;
}

export interface JoinRoomRequest {
  nickname: string;
}

export interface JoinRoomResponse {
  roomCode: string;
  playerId: string;
  isHost: boolean;
  room: Room;
  players: Player[];
}
