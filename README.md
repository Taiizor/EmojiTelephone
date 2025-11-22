# 🎮 Emoji Telephone

A mobile-first multiplayer party game where players transform sentences into emojis and back, creating hilarious results!

## 📱 Overview

Emoji Telephone combines the classic "telephone game" (Chinese Whispers) with emoji interpretation. Players take turns:
1. Writing a sentence
2. Converting someone else's sentence to emojis
3. Guessing what someone else's emojis mean

At the end, everyone sees how their original sentence evolved through the chain!

## 🏗️ Architecture

This is a monorepo containing:
- **Backend Server** (Node.js + TypeScript + Socket.IO)
- **Mobile App** (React Native + Expo)
- **Web App** (Coming soon - React + Next.js)
- **Shared Package** (Common types and constants)

```
emoji-telephone/
├── apps/
│   ├── server/         # Backend API + WebSocket server
│   └── mobile/         # React Native mobile app
├── packages/
│   └── shared/         # Shared TypeScript types
└── package.json        # Root workspace configuration
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm 9+
- For mobile development: Expo CLI

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Taiizor/EmojiTelephone.git
cd EmojiTelephone
```

2. Install dependencies:
```bash
npm install
```

3. Build the shared package:
```bash
npm run build --workspace=packages/shared
```

### Running the Backend Server

```bash
npm run dev:server
```

The server will start on `http://localhost:3001`

### Running the Mobile App

1. Configure environment variables:
```bash
cd apps/mobile
cp .env.example .env
```

2. Start the Expo development server:
```bash
npm run dev:mobile
```

3. Use the Expo Go app on your phone to scan the QR code, or press:
   - `i` for iOS simulator
   - `a` for Android emulator
   - `w` for web browser

## 🎮 How to Play

1. **Create a Room**: One player creates a room and shares the room code
2. **Join**: Other players join using the room code
3. **Start Game**: Host starts when everyone is ready (min 3 players)
4. **Phase 1**: Everyone writes a sentence (60 seconds)
5. **Phase 2**: Convert someone else's sentence to emojis (60 seconds)
6. **Phase 3**: Guess what someone else's emojis mean (60 seconds)
7. **Reveal**: See the hilarious transformations!

## 🛠️ Development

### Project Structure

#### Backend (`apps/server`)
- `src/index.ts` - Main server entry point
- `src/services/GameService.ts` - Game logic
- `src/services/SocketService.ts` - WebSocket handlers
- `src/store/GameStore.ts` - In-memory data store
- `src/routes/` - REST API endpoints

#### Mobile (`apps/mobile`)
- `App.tsx` - Main navigation setup
- `src/screens/` - All game screens
- `src/services/` - API and Socket.IO clients

#### Shared (`packages/shared`)
- `src/types.ts` - TypeScript interfaces
- `src/constants.ts` - Game configuration

### Available Scripts

From the root directory:
```bash
# Backend
npm run dev:server      # Run server in development mode
npm run build:server    # Build server for production
npm run start:server    # Run production server

# Mobile
npm run dev:mobile      # Start Expo development server

# Shared package
npm run build --workspace=packages/shared
```

### Technology Stack

**Backend:**
- Node.js + TypeScript
- Express.js (REST API)
- Socket.IO (Real-time communication)
- In-memory store (will migrate to Redis for production)

**Mobile:**
- React Native + Expo
- React Navigation
- Socket.IO Client
- TypeScript

**Shared:**
- TypeScript (types and constants)

## 🎯 Game Configuration

Default settings (can be modified in `packages/shared/src/constants.ts`):
- Max players: 10
- Emoji limit: 8 emojis per phrase
- Text max length: 120 characters
- Phase duration: 60 seconds per phase
- Min players: 3

## 🔐 Environment Variables

### Backend (`apps/server`)
- `PORT` - Server port (default: 3001)
- `CLIENT_URL` - Allowed CORS origin (default: *)

### Mobile (`apps/mobile`)
- `EXPO_PUBLIC_API_URL` - Backend API URL
- `EXPO_PUBLIC_SOCKET_URL` - WebSocket server URL

## 📦 Production Deployment

### Backend
```bash
npm run build:server
npm run start:server
```

Consider:
- Replace in-memory store with Redis
- Add environment-based configuration
- Set up proper CORS origins
- Add rate limiting and security middleware

### Mobile
```bash
cd apps/mobile
eas build --platform android
eas build --platform ios
```

Follow [Expo EAS Build documentation](https://docs.expo.dev/build/introduction/) for app store deployment.

## 🐛 Known Limitations (MVP)

- No user accounts or persistent profiles
- No chat functionality
- No replay/history of past games
- Single language support only
- In-memory storage (data lost on server restart)

## 🚧 Future Enhancements

- [ ] Web client for desktop browsers
- [ ] User accounts and friend lists
- [ ] Game history and statistics
- [ ] Custom emoji packs
- [ ] Multiple language support
- [ ] In-game chat
- [ ] Custom room settings
- [ ] Persistent storage with Redis/PostgreSQL

## 📄 License

MIT

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🙏 Acknowledgments

Inspired by classic party games and the universal language of emojis!