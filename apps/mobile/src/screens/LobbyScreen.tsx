import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import socketService from '../services/socket';
import { Player, RoomStateUpdate, PhaseChangedData, AssignmentData } from '@emoji-telephone/shared';

type LobbyScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Lobby'>;
type LobbyScreenRouteProp = RouteProp<RootStackParamList, 'Lobby'>;

interface Props {
  navigation: LobbyScreenNavigationProp;
  route: LobbyScreenRouteProp;
}

export default function LobbyScreen({ navigation, route }: Props) {
  const { roomCode, playerId, isHost } = route.params;
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);
  const [roomId, setRoomId] = useState<string>('');

  useEffect(() => {
    const socket = socketService.connect();

    socket.emit('join_room', { roomCode, playerId });

    socket.on('room_state', (data: RoomStateUpdate) => {
      setPlayers(data.players);
      setRoomId(data.room.id);
    });

    socket.on('player_joined', (player: Player) => {
      setPlayers((prev) => [...prev, player]);
    });

    socket.on('player_left', ({ playerId: leftPlayerId }) => {
      setPlayers((prev) => prev.filter((p) => p.id !== leftPlayerId));
    });

    socket.on('game_started', ({ roundId }) => {
      console.log('Game started, roundId:', roundId);
    });

    socket.on('phase_changed', (data: PhaseChangedData) => {
      console.log('Phase changed:', data.phase);
    });

    socket.on('assignment', (data: AssignmentData) => {
      // Navigate to appropriate phase screen based on assignment type
      if (data.assignmentType === 'text' && data.data === '') {
        // Phase 1: Write initial text
        navigation.replace('TextInputPhase', {
          roomCode,
          playerId,
          roundId: '',
          chainId: data.chainId,
        });
      } else if (data.assignmentType === 'text') {
        // Phase 2: Convert text to emoji
        navigation.replace('EmojiSelectionPhase', {
          roomCode,
          playerId,
          roundId: '',
          chainId: data.chainId,
          text: data.data,
        });
      } else if (data.assignmentType === 'emoji') {
        // Phase 3: Convert emoji back to text
        navigation.replace('EmojiToTextPhase', {
          roomCode,
          playerId,
          roundId: '',
          chainId: data.chainId,
          emojiString: data.data,
        });
      }
    });

    socket.on('error', (error) => {
      Alert.alert('Error', error.message);
    });

    return () => {
      socket.off('room_state');
      socket.off('player_joined');
      socket.off('player_left');
      socket.off('game_started');
      socket.off('phase_changed');
      socket.off('assignment');
      socket.off('error');
    };
  }, [roomCode, playerId, navigation]);

  const handleStartGame = () => {
    const socket = socketService.getSocket();
    if (!socket) return;

    if (players.length < 3) {
      Alert.alert('Not Enough Players', 'You need at least 3 players to start the game');
      return;
    }

    if (!roomId) {
      Alert.alert('Error', 'Room information not loaded yet. Please wait a moment.');
      return;
    }

    setLoading(true);
    socket.emit('host_start_game', { roomId });
  };

  const copyRoomCode = () => {
    Alert.alert('Room Code', roomCode, [
      { text: 'OK', style: 'default' },
    ]);
  };

  const renderPlayer = ({ item }: { item: Player }) => (
    <View style={styles.playerItem}>
      <Text style={styles.playerName}>
        {item.nickname} {item.isHost && '👑'}
      </Text>
      <View style={[styles.statusDot, item.connected ? styles.connected : styles.disconnected]} />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={copyRoomCode} style={styles.roomCodeContainer}>
          <Text style={styles.roomCodeLabel}>Room Code:</Text>
          <Text style={styles.roomCode}>{roomCode}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.playersSection}>
        <Text style={styles.sectionTitle}>
          Players ({players.length})
        </Text>
        <FlatList
          data={players}
          keyExtractor={(item) => item.id}
          renderItem={renderPlayer}
          contentContainerStyle={styles.playersList}
        />
      </View>

      {isHost && (
        <TouchableOpacity
          style={[styles.startButton, loading && styles.startButtonDisabled]}
          onPress={handleStartGame}
          disabled={loading}
        >
          <Text style={styles.startButtonText}>
            {loading ? 'Starting...' : 'Start Game'}
          </Text>
        </TouchableOpacity>
      )}

      {!isHost && (
        <View style={styles.waitingContainer}>
          <Text style={styles.waitingText}>Waiting for host to start the game...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  roomCodeContainer: {
    alignItems: 'center',
  },
  roomCodeLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  roomCode: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#6366f1',
    letterSpacing: 4,
  },
  playersSection: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  playersList: {
    paddingBottom: 20,
  },
  playerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  playerName: {
    fontSize: 16,
    color: '#1f2937',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  connected: {
    backgroundColor: '#10b981',
  },
  disconnected: {
    backgroundColor: '#ef4444',
  },
  startButton: {
    backgroundColor: '#6366f1',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  startButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  waitingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  waitingText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
});
