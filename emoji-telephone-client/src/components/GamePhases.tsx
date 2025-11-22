import React, { useState, useEffect } from 'react';
import { useGame } from '../contexts/GameContext';
import { GamePhase } from '../types';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import './GamePhases.css';

const GamePhases: React.FC = () => {
  const { roomState, submitText, submitEmoji } = useGame();
  const [textInput, setTextInput] = useState('');
  const [emojiInput, setEmojiInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (roomState?.currentRound) {
      const interval = setInterval(() => {
        const endsAt = new Date(roomState.currentRound!.phaseEndsAt).getTime();
        const now = Date.now();
        const left = Math.max(0, Math.floor((endsAt - now) / 1000));
        setTimeLeft(left);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [roomState]);

  if (!roomState?.currentRound) return null;

  const { phase } = roomState.currentRound;
  const currentPlayer = roomState.players.find(p => p.id === roomState.currentPlayerId);
  const hasSubmitted = currentPlayer?.hasSubmitted ?? false;

  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      await submitText(textInput);
      setTextInput('');
    }
  };

  const handleEmojiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (emojiInput.trim()) {
      await submitEmoji(emojiInput);
      setEmojiInput('');
      setShowEmojiPicker(false);
    }
  };

  const onEmojiClick = (emojiData: EmojiClickData) => {
    setEmojiInput(prev => prev + emojiData.emoji);
  };

  const renderPhase = () => {
    switch (phase) {
      case GamePhase.WriteText:
        return (
          <div className="phase-content">
            <h2 className="phase-title">📝 Write a Sentence</h2>
            <p className="phase-description">
              Write a creative sentence! It can be funny, weird, or anything you want.
            </p>
            
            {!hasSubmitted ? (
              <form onSubmit={handleTextSubmit} className="phase-form">
                <textarea
                  className="text-input"
                  placeholder="Enter your sentence here..."
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  maxLength={roomState.settings.maxSentenceLength}
                  rows={3}
                  autoFocus
                />
                <div className="char-count">
                  {textInput.length} / {roomState.settings.maxSentenceLength}
                </div>
                <button type="submit" className="btn btn-primary" disabled={!textInput.trim()}>
                  Submit
                </button>
              </form>
            ) : (
              <div className="submitted-message">
                <div className="checkmark">✓</div>
                <p>Submitted! Waiting for other players...</p>
              </div>
            )}
          </div>
        );

      case GamePhase.TextToEmoji:
        return (
          <div className="phase-content">
            <h2 className="phase-title">🎨 Convert to Emojis</h2>
            <div className="assignment-box">
              <p className="assignment-label">Your sentence:</p>
              <p className="assignment-text">{roomState.assignment?.text}</p>
            </div>
            <p className="phase-description">
              Use emojis to describe this sentence! (Max {roomState.settings.emojiLimit} emojis)
            </p>
            
            {!hasSubmitted ? (
              <form onSubmit={handleEmojiSubmit} className="phase-form">
                <div className="emoji-input-container">
                  <div className="emoji-display">
                    {emojiInput || '(No emojis selected)'}
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  >
                    {showEmojiPicker ? 'Hide' : 'Pick Emoji'}
                  </button>
                  {emojiInput && (
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => setEmojiInput('')}
                    >
                      Clear
                    </button>
                  )}
                </div>
                
                {showEmojiPicker && (
                  <div className="emoji-picker-container">
                    <EmojiPicker onEmojiClick={onEmojiClick} width="100%" />
                  </div>
                )}
                
                <button type="submit" className="btn btn-primary" disabled={!emojiInput.trim()}>
                  Submit
                </button>
              </form>
            ) : (
              <div className="submitted-message">
                <div className="checkmark">✓</div>
                <p>Submitted! Waiting for other players...</p>
              </div>
            )}
          </div>
        );

      case GamePhase.EmojiToText:
        return (
          <div className="phase-content">
            <h2 className="phase-title">🔤 Guess from Emojis</h2>
            <div className="assignment-box emoji-box">
              <p className="assignment-label">These emojis:</p>
              <p className="assignment-emoji">{roomState.assignment?.emoji}</p>
            </div>
            <p className="phase-description">
              What sentence do these emojis represent?
            </p>
            
            {!hasSubmitted ? (
              <form onSubmit={handleTextSubmit} className="phase-form">
                <textarea
                  className="text-input"
                  placeholder="What do you think it means?"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  maxLength={roomState.settings.maxSentenceLength}
                  rows={3}
                  autoFocus
                />
                <div className="char-count">
                  {textInput.length} / {roomState.settings.maxSentenceLength}
                </div>
                <button type="submit" className="btn btn-primary" disabled={!textInput.trim()}>
                  Submit
                </button>
              </form>
            ) : (
              <div className="submitted-message">
                <div className="checkmark">✓</div>
                <p>Submitted! Waiting for other players...</p>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="game-phases">
      <div className="game-container">
        <div className="timer-bar">
          <div className="timer-text">⏱️ {timeLeft}s</div>
          <div className="timer-progress" style={{ width: `${(timeLeft / roomState.settings.phaseTimeSeconds) * 100}%` }} />
        </div>
        
        <div className="players-status">
          {roomState.players.filter(p => p.connected).map((player, index) => (
            <div key={player.id} className={`player-status ${player.hasSubmitted ? 'submitted' : ''}`}>
              <div className="player-status-avatar" style={{ backgroundColor: `hsl(${index * 360 / roomState.players.length}, 70%, 60%)` }}>
                {player.nickname.charAt(0).toUpperCase()}
              </div>
              {player.hasSubmitted && <span className="status-check">✓</span>}
            </div>
          ))}
        </div>

        {renderPhase()}
      </div>
    </div>
  );
};

export default GamePhases;
