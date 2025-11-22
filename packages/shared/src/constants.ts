/**
 * Shared constants for Emoji Telephone game
 */

export const DEFAULT_ROOM_SETTINGS = {
  maxPlayers: 10,
  emojiLimit: 8,
  textMaxLength: 120,
  phaseDurationSeconds: 60,
};

export const ROOM_CODE_LENGTH = 6;
export const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Exclude similar chars

export const PHASE_DURATIONS = {
  write_text: 60,
  text_to_emoji: 60,
  emoji_to_text: 60,
  reveal: 0, // No automatic timeout for reveal phase
} as const;

export const ERROR_CODES = {
  ROOM_NOT_FOUND: 'ROOM_NOT_FOUND',
  ROOM_FULL: 'ROOM_FULL',
  PLAYER_NOT_FOUND: 'PLAYER_NOT_FOUND',
  NOT_HOST: 'NOT_HOST',
  INVALID_PHASE: 'INVALID_PHASE',
  GAME_IN_PROGRESS: 'GAME_IN_PROGRESS',
  NOT_ENOUGH_PLAYERS: 'NOT_ENOUGH_PLAYERS',
  INVALID_INPUT: 'INVALID_INPUT',
  ALREADY_SUBMITTED: 'ALREADY_SUBMITTED',
} as const;

export const MIN_PLAYERS = 3;
export const MAX_NICKNAME_LENGTH = 20;
