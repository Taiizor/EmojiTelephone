import React from 'react';
import './App.css';
import { GameProvider, useGame } from './contexts/GameContext';
import Home from './components/Home';
import Lobby from './components/Lobby';
import GamePhases from './components/GamePhases';
import Results from './components/Results';
import { RoomStatus, GamePhase } from './types';

function GameContent() {
  const { roomState, error, connecting } = useGame();

  if (connecting) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Connecting to server...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <h2>⚠️ Error</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (!roomState) {
    return <Home />;
  }

  if (roomState.status === RoomStatus.Lobby) {
    return <Lobby />;
  }

  if (roomState.status === RoomStatus.InRound && roomState.currentRound) {
    if (roomState.currentRound.phase === GamePhase.Reveal) {
      return <Results />;
    }
    return <GamePhases />;
  }

  if (roomState.status === RoomStatus.ShowingResults) {
    return <Results />;
  }

  return <Home />;
}

function App() {
  return (
    <GameProvider>
      <div className="App">
        <GameContent />
      </div>
    </GameProvider>
  );
}

export default App;
