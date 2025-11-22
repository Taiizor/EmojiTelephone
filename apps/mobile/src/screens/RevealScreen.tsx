import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import socketService from '../services/socket';
import { RevealStateData, ChainRevealData } from '@emoji-telephone/shared';

type RevealScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Reveal'>;
type RevealScreenRouteProp = RouteProp<RootStackParamList, 'Reveal'>;

interface Props {
  navigation: RevealScreenNavigationProp;
  route: RevealScreenRouteProp;
}

export default function RevealScreen({ navigation, route }: Props) {
  const { roomCode, playerId, roundId, isHost } = route.params;
  const [currentSlide, setCurrentSlide] = useState(0);
  const [totalSlides, setTotalSlides] = useState(0);
  const [chainData, setChainData] = useState<ChainRevealData | null>(null);

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    socket.on('reveal_state', (data: RevealStateData) => {
      setCurrentSlide(data.currentSlideIndex);
      setTotalSlides(data.totalSlides);
      setChainData(data.currentChainData);
    });

    return () => {
      socket.off('reveal_state');
    };
  }, []);

  const handleNext = () => {
    const socket = socketService.getSocket();
    if (!socket || !isHost) return;

    const room = roomCode; // We'd need to get the actual room ID
    socket.emit('host_next_slide', { roomId: room });
  };

  const handlePrevious = () => {
    const socket = socketService.getSocket();
    if (!socket || !isHost) return;

    const room = roomCode;
    socket.emit('host_prev_slide', { roomId: room });
  };

  const handlePlayAgain = () => {
    Alert.alert(
      'Play Again?',
      'Would you like to play another round?',
      [
        {
          text: 'Leave',
          onPress: () => navigation.navigate('Home'),
          style: 'cancel',
        },
        {
          text: 'Play Again',
          onPress: () => {
            // Navigate back to lobby
            navigation.navigate('Lobby', {
              roomCode,
              playerId,
              isHost,
            });
          },
        },
      ]
    );
  };

  if (!chainData) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading results...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.slideCounter}>
        <Text style={styles.slideCounterText}>
          {currentSlide + 1} / {totalSlides}
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Original Text</Text>
            <Text style={styles.playerName}>by {chainData.originalPlayerNickname}</Text>
            <View style={styles.textBox}>
              <Text style={styles.text}>{chainData.originalText}</Text>
            </View>
          </View>

          <View style={styles.arrow}>
            <Text style={styles.arrowText}>↓</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Emoji Translation</Text>
            <Text style={styles.playerName}>by {chainData.emojiPlayerNickname}</Text>
            <View style={styles.emojiBox}>
              <Text style={styles.emoji}>{chainData.emojiString}</Text>
            </View>
          </View>

          <View style={styles.arrow}>
            <Text style={styles.arrowText}>↓</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Final Translation</Text>
            <Text style={styles.playerName}>by {chainData.finalPlayerNickname}</Text>
            <View style={styles.textBox}>
              <Text style={styles.text}>{chainData.finalText}</Text>
            </View>
          </View>
        </View>
      </View>

      {isHost && (
        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.controlButton, currentSlide === 0 && styles.controlButtonDisabled]}
            onPress={handlePrevious}
            disabled={currentSlide === 0}
          >
            <Text style={styles.controlButtonText}>← Previous</Text>
          </TouchableOpacity>

          {currentSlide === totalSlides - 1 ? (
            <TouchableOpacity
              style={[styles.controlButton, styles.playAgainButton]}
              onPress={handlePlayAgain}
            >
              <Text style={styles.controlButtonText}>Play Again</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.controlButton}
              onPress={handleNext}
            >
              <Text style={styles.controlButtonText}>Next →</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {!isHost && (
        <View style={styles.waitingContainer}>
          <Text style={styles.waitingText}>Host is controlling the slides</Text>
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
  loadingText: {
    flex: 1,
    textAlign: 'center',
    marginTop: 100,
    fontSize: 18,
    color: '#6b7280',
  },
  slideCounter: {
    backgroundColor: '#fff',
    padding: 16,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  slideCounterText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6366f1',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 4,
  },
  playerName: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 8,
  },
  textBox: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  text: {
    fontSize: 16,
    color: '#1f2937',
  },
  emojiBox: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  emoji: {
    fontSize: 36,
  },
  arrow: {
    alignItems: 'center',
    marginVertical: 8,
  },
  arrowText: {
    fontSize: 24,
    color: '#6366f1',
  },
  controls: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  controlButton: {
    flex: 1,
    backgroundColor: '#6366f1',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  controlButtonDisabled: {
    backgroundColor: '#d1d5db',
  },
  playAgainButton: {
    backgroundColor: '#10b981',
  },
  controlButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  waitingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  waitingText: {
    fontSize: 16,
    color: '#6b7280',
  },
});
