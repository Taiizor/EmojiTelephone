export interface Player {
  id: string;
  nickname: string;
  isHost: boolean;
  connected: boolean;
  hasSubmitted: boolean;
}

export interface RoomSettings {
  sentencesPerPlayer: number;
  emojiLimit: number;
  maxSentenceLength: number;
  phaseTimeSeconds: number;
}

export enum RoomStatus {
  Lobby = 0,
  InRound = 1,
  ShowingResults = 2
}

export enum GamePhase {
  WriteText = 0,
  TextToEmoji = 1,
  EmojiToText = 2,
  Reveal = 3
}

export enum StepType {
  Text = 0,
  Emoji = 1
}

export interface ChainStep {
  type: StepType;
  playerNickname: string;
  value: string;
}

export interface Chain {
  originPlayerId: string;
  originPlayerNickname: string;
  originText: string;
  steps: ChainStep[];
}

export interface CurrentRound {
  phase: GamePhase;
  phaseEndsAt: string;
  currentSlideIndex: number;
  chains?: Chain[];
}

export interface RoomState {
  id: string;
  roomCode: string;
  status: RoomStatus;
  settings: RoomSettings;
  currentPlayerId: string;
  players: Player[];
  currentRound?: CurrentRound;
  assignment?: {
    text?: string;
    emoji?: string;
  };
  isHost: boolean;
}
