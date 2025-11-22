import React from 'react';
import { useGame } from '../contexts/GameContext';
import './Lobby.css';

const Lobby: React.FC = () => {
  const { roomState, startGame } = useGame();

  if (!roomState) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomState.roomCode);
  };

  const connectedPlayers = roomState.players.filter(p => p.connected);
  const canStart = connectedPlayers.length >= 3;

  return (
    <div className="lobby">
      <div className="lobby-container">
        <h1 className="lobby-title">🎮 Game Lobby</h1>
        
        <div className="room-code-section">
          <p className="room-code-label">Room Code:</p>
          <div className="room-code-box">
            <span className="room-code">{roomState.roomCode}</span>
            <button className="copy-btn" onClick={handleCopyCode}>
              📋 Copy
            </button>
          </div>
          <p className="room-hint">Share this code with your friends!</p>
        </div>

        <div className="players-section">
          <h2 className="section-title">Players ({connectedPlayers.length})</h2>
          <div className="players-list">
            {connectedPlayers.map((player, index) => (
              <div key={player.id} className="player-card">
                <div className="player-avatar" style={{ backgroundColor: `hsl(${index * 360 / connectedPlayers.length}, 70%, 60%)` }}>
                  {player.nickname.charAt(0).toUpperCase()}
                </div>
                <div className="player-info">
                  <span className="player-name">{player.nickname}</span>
                  {player.isHost && <span className="host-badge">👑 Host</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {roomState.isHost && (
          <div className="host-actions">
            {!canStart && (
              <p className="warning">Need at least 3 players to start!</p>
            )}
            <button 
              className="btn btn-primary btn-large" 
              onClick={startGame}
              disabled={!canStart}
            >
              Start Game
            </button>
          </div>
        )}

        {!roomState.isHost && (
          <p className="waiting-message">Waiting for host to start the game...</p>
        )}
      </div>
    </div>
  );
};

export default Lobby;
