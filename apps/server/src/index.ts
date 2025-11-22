import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import { GameStore } from './store/GameStore';
import { GameService } from './services/GameService';
import { SocketService } from './services/SocketService';
import { createRoomRoutes } from './routes/rooms';

const PORT = process.env.PORT || 3001;

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Initialize game store and services
const gameStore = new GameStore();
const gameService = new GameService(gameStore);
const socketService = new SocketService(io, gameService, gameStore);

// REST API routes
app.use('/api', createRoomRoutes(gameService));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Start server
httpServer.listen(PORT, () => {
  console.log(`🎮 Emoji Telephone server running on port ${PORT}`);
  console.log(`📡 WebSocket server ready`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  httpServer.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});
