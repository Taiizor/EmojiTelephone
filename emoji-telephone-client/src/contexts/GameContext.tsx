import React, { createContext, useContext, useState, useEffect } from 'react';
import { RoomState } from '../types';
import { gameService } from '../services/gameService';

interface GameContextType {
  roomState: RoomState | null;
  error: string | null;
  connecting: boolean;
  createRoom: (nickname: string) => Promise<void>;
  joinRoom: (roomCode: string, nickname: string) => Promise<void>;
  startGame: () => Promise<void>;
  submitText: (text: string) => Promise<void>;
  submitEmoji: (emoji: string) => Promise<void>;
  nextSlide: () => Promise<void>;
  previousSlide: () => Promise<void>;
  playAgain: () => Promise<void>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        // Register callbacks BEFORE connecting so they're ready for events
        gameService.onRoomUpdate((state) => {
          console.log('GameContext: RoomUpdate callback triggered', state);
          setRoomState(state);
          setError(null); // Clear any previous errors when we get a room update
        });
        gameService.onError((err) => {
          console.log('GameContext: Error callback triggered', err);
          setError(err);
        });
        
        // Now connect
        await gameService.connect();
        console.log('GameContext: Connection established');
        setConnecting(false);
      } catch (err) {
        console.error('Failed to connect:', err);
        setError('Failed to connect to server');
        setConnecting(false);
      }
    };

    init();

    return () => {
      // Don't disconnect on cleanup in development mode (React Strict Mode)
      // The connection is reused across mounts
    };
  }, []);

  const createRoom = async (nickname: string) => {
    setError(null);
    await gameService.createRoom(nickname);
  };

  const joinRoom = async (roomCode: string, nickname: string) => {
    setError(null);
    await gameService.joinRoom(roomCode, nickname);
  };

  const startGame = async () => {
    if (!roomState) return;
    setError(null);
    await gameService.startGame(roomState.id);
  };

  const submitText = async (text: string) => {
    if (!roomState) return;
    setError(null);
    await gameService.submitText(roomState.id, text);
  };

  const submitEmoji = async (emoji: string) => {
    if (!roomState) return;
    setError(null);
    await gameService.submitEmoji(roomState.id, emoji);
  };

  const nextSlide = async () => {
    if (!roomState) return;
    await gameService.nextSlide(roomState.id);
  };

  const previousSlide = async () => {
    if (!roomState) return;
    await gameService.previousSlide(roomState.id);
  };

  const playAgain = async () => {
    if (!roomState) return;
    setError(null);
    await gameService.playAgain(roomState.id);
  };

  return (
    <GameContext.Provider value={{
      roomState,
      error,
      connecting,
      createRoom,
      joinRoom,
      startGame,
      submitText,
      submitEmoji,
      nextSlide,
      previousSlide,
      playAgain
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
