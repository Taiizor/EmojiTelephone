import { CreateRoomResponse, JoinRoomResponse } from '@emoji-telephone/shared';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api';

export async function createRoom(nickname: string): Promise<CreateRoomResponse> {
  const response = await fetch(`${API_URL}/rooms`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ nickname }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create room');
  }

  return response.json();
}

export async function joinRoom(roomCode: string, nickname: string): Promise<JoinRoomResponse> {
  const response = await fetch(`${API_URL}/rooms/${roomCode}/join`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ nickname }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to join room');
  }

  return response.json();
}
