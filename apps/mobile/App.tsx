import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import LobbyScreen from './src/screens/LobbyScreen';
import TextInputPhaseScreen from './src/screens/TextInputPhaseScreen';
import EmojiSelectionPhaseScreen from './src/screens/EmojiSelectionPhaseScreen';
import EmojiToTextPhaseScreen from './src/screens/EmojiToTextPhaseScreen';
import RevealScreen from './src/screens/RevealScreen';

export type RootStackParamList = {
  Home: undefined;
  Lobby: { roomCode: string; playerId: string; isHost: boolean };
  TextInputPhase: { roomCode: string; playerId: string; roundId: string; chainId: string };
  EmojiSelectionPhase: { roomCode: string; playerId: string; roundId: string; chainId: string; text: string };
  EmojiToTextPhase: { roomCode: string; playerId: string; roundId: string; chainId: string; emojiString: string };
  Reveal: { roomCode: string; playerId: string; roundId: string; isHost: boolean };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <>
      <StatusBar style="auto" />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#6366f1',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen 
            name="Home" 
            component={HomeScreen}
            options={{ title: 'Emoji Telephone' }}
          />
          <Stack.Screen 
            name="Lobby" 
            component={LobbyScreen}
            options={{ title: 'Game Lobby' }}
          />
          <Stack.Screen 
            name="TextInputPhase" 
            component={TextInputPhaseScreen}
            options={{ title: 'Write a Sentence' }}
          />
          <Stack.Screen 
            name="EmojiSelectionPhase" 
            component={EmojiSelectionPhaseScreen}
            options={{ title: 'Convert to Emoji' }}
          />
          <Stack.Screen 
            name="EmojiToTextPhase" 
            component={EmojiToTextPhaseScreen}
            options={{ title: 'Guess the Sentence' }}
          />
          <Stack.Screen 
            name="Reveal" 
            component={RevealScreen}
            options={{ title: 'Results!' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}
