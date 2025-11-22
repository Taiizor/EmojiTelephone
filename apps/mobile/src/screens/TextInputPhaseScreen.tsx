import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import socketService from '../services/socket';
import { PhaseChangedData, AssignmentData } from '@emoji-telephone/shared';

type TextInputPhaseScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'TextInputPhase'>;
type TextInputPhaseScreenRouteProp = RouteProp<RootStackParamList, 'TextInputPhase'>;

interface Props {
  navigation: TextInputPhaseScreenNavigationProp;
  route: TextInputPhaseScreenRouteProp;
}

export default function TextInputPhaseScreen({ navigation, route }: Props) {
  const { roomCode, playerId, chainId } = route.params;
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    socket.on('phase_changed', (data: PhaseChangedData) => {
      // Navigate to next phase
      console.log('Phase changed to:', data.phase);
    });

    socket.on('assignment', (data: AssignmentData) => {
      if (data.assignmentType === 'text' && data.data !== '') {
        // Phase 2: Convert text to emoji
        navigation.replace('EmojiSelectionPhase', {
          roomCode,
          playerId,
          roundId: data.chainId,
          chainId: data.chainId,
          text: data.data,
        });
      } else if (data.assignmentType === 'emoji') {
        // Phase 3: Convert emoji back to text
        navigation.replace('EmojiToTextPhase', {
          roomCode,
          playerId,
          roundId: data.chainId,
          chainId: data.chainId,
          emojiString: data.data,
        });
      }
    });

    // Timer countdown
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
      socket.off('phase_changed');
      socket.off('assignment');
    };
  }, [roomCode, playerId, chainId, navigation]);

  const handleSubmit = () => {
    if (!text.trim()) {
      Alert.alert('Error', 'Please enter a sentence');
      return;
    }

    const socket = socketService.getSocket();
    if (!socket) return;

    socket.emit('submit_text', {
      roundId: chainId,
      chainId: chainId,
      text: text.trim(),
    });

    setSubmitted(true);
    Alert.alert('Submitted!', 'Waiting for other players...');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>{timeLeft}s</Text>
        </View>

        <Text style={styles.instruction}>
          Write a short sentence or phrase:
        </Text>

        <TextInput
          style={styles.textInput}
          placeholder="Enter your sentence here..."
          value={text}
          onChangeText={setText}
          maxLength={120}
          multiline
          numberOfLines={3}
          editable={!submitted}
        />

        <Text style={styles.charCount}>
          {text.length}/120
        </Text>

        <TouchableOpacity
          style={[styles.submitButton, submitted && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={submitted}
        >
          <Text style={styles.submitButtonText}>
            {submitted ? '✓ Submitted' : 'Submit'}
          </Text>
        </TouchableOpacity>

        {submitted && (
          <Text style={styles.waitingText}>
            Waiting for other players to finish...
          </Text>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  timerText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  instruction: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  textInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  charCount: {
    textAlign: 'right',
    color: '#6b7280',
    marginTop: 8,
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: '#6366f1',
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
  waitingText: {
    textAlign: 'center',
    color: '#6b7280',
    marginTop: 20,
    fontSize: 16,
  },
});
