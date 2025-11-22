import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import socketService from '../services/socket';
import { PhaseChangedData, AssignmentData, EMOJI_CATEGORIES } from '@emoji-telephone/shared';

type EmojiSelectionPhaseScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'EmojiSelectionPhase'>;
type EmojiSelectionPhaseScreenRouteProp = RouteProp<RootStackParamList, 'EmojiSelectionPhase'>;

interface Props {
  navigation: EmojiSelectionPhaseScreenNavigationProp;
  route: EmojiSelectionPhaseScreenRouteProp;
}

export default function EmojiSelectionPhaseScreen({ navigation, route }: Props) {
  const { roomCode, playerId, chainId, text } = route.params;
  const [selectedEmojis, setSelectedEmojis] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const maxEmojis = 8;

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    socket.on('assignment', (data: AssignmentData) => {
      if (data.assignmentType === 'emoji') {
        navigation.replace('EmojiToTextPhase', {
          roomCode,
          playerId,
          roundId: data.chainId,
          chainId: data.chainId,
          emojiString: data.data,
        });
      }
    });

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
      socket.off('assignment');
    };
  }, [roomCode, playerId, chainId, navigation]);

  const handleEmojiSelect = (emoji: string) => {
    if (submitted) return;

    if (selectedEmojis.includes(emoji)) {
      setSelectedEmojis(selectedEmojis.filter(e => e !== emoji));
    } else if (selectedEmojis.length < maxEmojis) {
      setSelectedEmojis([...selectedEmojis, emoji]);
    } else {
      Alert.alert('Limit Reached', `You can only select ${maxEmojis} emojis`);
    }
  };

  const handleSubmit = () => {
    if (selectedEmojis.length === 0) {
      Alert.alert('Error', 'Please select at least one emoji');
      return;
    }

    const socket = socketService.getSocket();
    if (!socket) return;

    socket.emit('submit_emoji', {
      roundId: chainId,
      chainId: chainId,
      emojiString: selectedEmojis.join(''),
    });

    setSubmitted(true);
    Alert.alert('Submitted!', 'Waiting for other players...');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>{timeLeft}s</Text>
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.instruction}>Convert this sentence to emojis:</Text>
          <Text style={styles.originalText}>{text}</Text>
        </View>

        <View style={styles.selectedContainer}>
          <Text style={styles.selectedLabel}>
            Selected ({selectedEmojis.length}/{maxEmojis}):
          </Text>
          <View style={styles.selectedEmojis}>
            {selectedEmojis.map((emoji, index) => (
              <Text key={index} style={styles.selectedEmoji}>{emoji}</Text>
            ))}
          </View>
        </View>
      </View>

      <ScrollView style={styles.emojiGrid}>
        {Object.entries(EMOJI_CATEGORIES).map(([category, emojis]) => (
          <View key={category} style={styles.category}>
            <Text style={styles.categoryTitle}>{category}</Text>
            <View style={styles.emojiRow}>
              {emojis.map((emoji, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.emojiButton,
                    selectedEmojis.includes(emoji) && styles.emojiButtonSelected,
                  ]}
                  onPress={() => handleEmojiSelect(emoji)}
                  disabled={submitted}
                >
                  <Text style={styles.emoji}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={[styles.submitButton, submitted && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={submitted}
      >
        <Text style={styles.submitButtonText}>
          {submitted ? '✓ Submitted' : 'Submit'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  timerText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  textContainer: {
    marginBottom: 16,
  },
  instruction: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 8,
    textAlign: 'center',
  },
  originalText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    textAlign: 'center',
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  selectedContainer: {
    marginTop: 16,
  },
  selectedLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  selectedEmojis: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    minHeight: 50,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 8,
  },
  selectedEmoji: {
    fontSize: 32,
    marginRight: 8,
  },
  emojiGrid: {
    flex: 1,
    padding: 16,
  },
  category: {
    marginBottom: 20,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  emojiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emojiButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 4,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  emojiButtonSelected: {
    backgroundColor: '#dbeafe',
    borderWidth: 2,
    borderColor: '#6366f1',
  },
  emoji: {
    fontSize: 28,
  },
  submitButton: {
    backgroundColor: '#6366f1',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#10b981',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
