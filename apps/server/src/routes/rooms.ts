import { Router } from 'express';
import { GameService } from '../services/GameService';
import { CreateRoomRequest, JoinRoomRequest, MAX_NICKNAME_LENGTH } from '@emoji-telephone/shared';

export function createRoomRoutes(gameService: GameService) {
  const router = Router();

  router.post('/rooms', (req, res) => {
    try {
      const { nickname } = req.body as CreateRoomRequest;

      if (!nickname || nickname.trim().length === 0) {
        return res.status(400).json({ error: 'Nickname is required' });
      }

      if (nickname.length > MAX_NICKNAME_LENGTH) {
        return res.status(400).json({ error: 'Nickname is too long' });
      }

      const { room, player } = gameService.createRoom(nickname.trim());

      res.json({
        roomCode: room.code,
        playerId: player.id,
        room,
      });
    } catch (error) {
      console.error('Error creating room:', error);
      res.status(500).json({ error: 'Failed to create room' });
    }
  });

  router.post('/rooms/:roomCode/join', (req, res) => {
    try {
      const { roomCode } = req.params;
      const { nickname } = req.body as JoinRoomRequest;

      if (!nickname || nickname.trim().length === 0) {
        return res.status(400).json({ error: 'Nickname is required' });
      }

      if (nickname.length > MAX_NICKNAME_LENGTH) {
        return res.status(400).json({ error: 'Nickname is too long' });
      }

      const { room, player } = gameService.joinRoom(roomCode.toUpperCase(), nickname.trim());

      res.json({
        roomCode: room.code,
        playerId: player.id,
        isHost: player.isHost,
        room,
      });
    } catch (error: any) {
      console.error('Error joining room:', error);
      
      if (error.message === 'ROOM_NOT_FOUND') {
        return res.status(404).json({ error: 'Room not found' });
      }
      if (error.message === 'ROOM_FULL') {
        return res.status(400).json({ error: 'Room is full' });
      }
      if (error.message === 'GAME_IN_PROGRESS') {
        return res.status(400).json({ error: 'Game is already in progress' });
      }

      res.status(500).json({ error: 'Failed to join room' });
    }
  });

  return router;
}
