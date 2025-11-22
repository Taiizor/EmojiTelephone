# Emoji Telephone - Backend Server

Node.js + TypeScript backend server for the Emoji Telephone game.

## Features

- REST API for room creation and joining
- WebSocket communication via Socket.IO
- Real-time game state synchronization
- In-memory game store (MVP - will be Redis in production)
- Phase-based game flow with automatic transitions
- Player connection management

## API Endpoints

### REST API

**POST /api/rooms**
- Create a new game room
- Body: `{ nickname: string }`
- Response: `{ roomCode: string, playerId: string, room: Room }`

**POST /api/rooms/:roomCode/join**
- Join an existing room
- Body: `{ nickname: string }`
- Response: `{ roomCode: string, playerId: string, isHost: boolean, room: Room }`

**GET /health**
- Health check endpoint
- Response: `{ status: 'ok', timestamp: number }`

### WebSocket Events

**Client → Server:**
- `join_room` - Join room with Socket.IO
- `submit_text` - Submit text in phase 1
- `submit_emoji` - Submit emojis in phase 2
- `submit_text_from_emoji` - Submit text in phase 3
- `host_start_game` - Host starts the game
- `host_next_slide` - Host advances reveal slide
- `host_prev_slide` - Host goes back a slide
- `leave_room` - Leave the current room

**Server → Client:**
- `room_state` - Full room state update
- `phase_changed` - Game phase transition
- `assignment` - Player's task assignment
- `reveal_state` - Current reveal slide
- `error` - Error message
- `player_joined` - New player joined
- `player_left` - Player left
- `game_started` - Game has begun

## Development

```bash
# Install dependencies (from root)
npm install

# Build
npm run build

# Run in development mode
npm run dev

# Run in production
npm start
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

- `PORT` - Server port (default: 3001)
- `CLIENT_URL` - CORS allowed origins (default: *)
- `NODE_ENV` - Environment (development/production)

## Architecture

### Services

- **GameService** - Core game logic and state management
- **SocketService** - WebSocket event handling and room broadcasting
- **GameStore** - In-memory data storage

### Data Models

- **Room** - Game room with settings and players
- **Player** - Individual player with connection state
- **Round** - Current game round with phase information
- **Chain** - Sentence→Emoji→Sentence transformation chain

## Production Considerations

For production deployment:
1. Replace GameStore with Redis for persistence
2. Add rate limiting
3. Implement proper authentication
4. Add comprehensive logging
5. Set up monitoring and error tracking
6. Configure proper CORS origins
7. Add input validation middleware
8. Implement graceful shutdown
