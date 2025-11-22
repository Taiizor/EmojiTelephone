import React, { useState } from 'react';
import { useGame } from '../contexts/GameContext';
import './Home.css';

const Home: React.FC = () => {
  const { createRoom, joinRoom } = useGame();
  const [nickname, setNickname] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [mode, setMode] = useState<'select' | 'create' | 'join'>('select');

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nickname.trim()) {
      await createRoom(nickname);
    }
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nickname.trim() && roomCode.trim()) {
      await joinRoom(roomCode.toUpperCase(), nickname);
    }
  };

  return (
    <div className="home">
      <div className="home-container">
        <h1 className="title">🎮 Emoji Telephone</h1>
        <p className="subtitle">The hilarious party game of emojis and misunderstandings!</p>

        {mode === 'select' && (
          <div className="button-group">
            <button className="btn btn-primary" onClick={() => setMode('create')}>
              Create Room
            </button>
            <button className="btn btn-secondary" onClick={() => setMode('join')}>
              Join Room
            </button>
          </div>
        )}

        {mode === 'create' && (
          <form onSubmit={handleCreateRoom} className="form">
            <input
              type="text"
              className="input"
              placeholder="Enter your nickname"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
              autoFocus
            />
            <div className="button-group">
              <button type="submit" className="btn btn-primary" disabled={!nickname.trim()}>
                Create Room
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setMode('select')}>
                Back
              </button>
            </div>
          </form>
        )}

        {mode === 'join' && (
          <form onSubmit={handleJoinRoom} className="form">
            <input
              type="text"
              className="input"
              placeholder="Enter room code"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              maxLength={6}
              autoFocus
            />
            <input
              type="text"
              className="input"
              placeholder="Enter your nickname"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
            />
            <div className="button-group">
              <button type="submit" className="btn btn-primary" disabled={!nickname.trim() || !roomCode.trim()}>
                Join Room
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setMode('select')}>
                Back
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Home;
