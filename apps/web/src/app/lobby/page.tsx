'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { Player, RoomStateUpdate } from '@emoji-telephone/shared';
import styles from './lobby.module.css';

function LobbyContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const roomCode = searchParams.get('roomCode');
  const playerId = searchParams.get('playerId');
  const isHost = searchParams.get('isHost') === 'true';

  const [players, setPlayers] = useState<Player[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [loading, setLoading] = useState(false);
  const [roomId, setRoomId] = useState<string>('');

  useEffect(() => {
    if (!roomCode || !playerId) {
      router.push('/');
      return;
    }

    const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';
    const newSocket = io(SOCKET_URL, {
      transports: ['websocket'],
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to server');
      newSocket.emit('join_room', { roomCode, playerId });
    });

    newSocket.on('room_state', (data: RoomStateUpdate) => {
      setPlayers(data.players);
      setRoomId(data.room.id);
    });

    newSocket.on('player_joined', (player: Player) => {
      setPlayers((prev) => [...prev, player]);
    });

    newSocket.on('player_left', ({ playerId: leftPlayerId }) => {
      setPlayers((prev) => prev.filter((p) => p.id !== leftPlayerId));
    });

    newSocket.on('game_started', () => {
      console.log('Game started!');
      // In a full implementation, navigate to game screens
    });

    return () => {
      newSocket.disconnect();
    };
  }, [roomCode, playerId, router]);

  const handleStartGame = () => {
    if (!socket || players.length < 3) {
      alert('You need at least 3 players to start the game');
      return;
    }

    if (!roomId) {
      alert('Room ID not available');
      return;
    }

    setLoading(true);
    socket.emit('host_start_game', { roomId });
  };

  const copyRoomCode = () => {
    if (roomCode) {
      navigator.clipboard.writeText(roomCode);
      alert(`Room code ${roomCode} copied to clipboard!`);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.roomCodeContainer} onClick={copyRoomCode}>
          <p className={styles.roomCodeLabel}>Room Code:</p>
          <h2 className={styles.roomCode}>{roomCode}</h2>
          <p className={styles.copyHint}>Tap to copy</p>
        </div>
      </div>

      <div className={styles.playersSection}>
        <h3 className={styles.sectionTitle}>Players ({players.length})</h3>
        <div className={styles.playersList}>
          {players.map((player) => (
            <div key={player.id} className={styles.playerItem}>
              <span className={styles.playerName}>
                {player.nickname} {player.isHost && '👑'}
              </span>
              <span
                className={`${styles.statusDot} ${
                  player.connected ? styles.connected : styles.disconnected
                }`}
              />
            </div>
          ))}
        </div>
      </div>

      {isHost && (
        <button
          className={styles.startButton}
          onClick={handleStartGame}
          disabled={loading || players.length < 3}
        >
          {loading ? 'Starting...' : 'Start Game'}
        </button>
      )}

      {!isHost && (
        <div className={styles.waitingContainer}>
          <p className={styles.waitingText}>Waiting for host to start the game...</p>
        </div>
      )}
    </div>
  );
}

export default function LobbyPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LobbyContent />
    </Suspense>
  );
}
