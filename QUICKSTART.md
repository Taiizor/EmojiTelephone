# 🚀 Quick Start Guide - Emoji Telephone

Get the Emoji Telephone game running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- npm 9+ installed
- (Optional) For mobile: Expo Go app on your phone

## Step 1: Clone and Install

```bash
# Clone the repository
git clone https://github.com/Taiizor/EmojiTelephone.git
cd EmojiTelephone

# Install all dependencies
npm install

# Build shared package
npm run build --workspace=packages/shared
```

## Step 2: Start the Backend Server

```bash
# Build and start the server
npm run build:server
npm run start:server
```

You should see:
```
🎮 Emoji Telephone server running on port 3001
📡 WebSocket server ready
🏥 Health check: http://localhost:3001/health
```

The server is now running at `http://localhost:3001`

## Step 3: Choose Your Client

### Option A: Web Client (Easiest)

Open a new terminal:

```bash
# Go to web directory
cd apps/web

# Copy environment file
cp .env.example .env.local

# Install dependencies (if not already)
npm install

# Start development server
npm run dev
```

Open http://localhost:3000 in your browser!

### Option B: Mobile App

```bash
# Go to mobile directory
cd apps/mobile

# Copy environment file
cp .env.example .env

# Install dependencies (if not already)
npm install

# Start Expo
npm start
```

Then:
1. Install "Expo Go" app on your phone (iOS/Android)
2. Scan the QR code shown in terminal
3. The app will open on your phone!

## Step 4: Play the Game!

### For Web:
1. Open http://localhost:3000
2. Enter a nickname
3. Click "Create Room"
4. Share the room code with friends
5. Have them join at the same URL
6. Start the game when ready!

### For Mobile:
1. Open the app
2. Enter a nickname
3. Tap "Create Room"
4. Share the room code
5. Friends open the app and tap "Join Room"
6. Enter the code and start playing!

## Troubleshooting

### Server won't start
```bash
# Make sure port 3001 is free
lsof -ti:3001 | xargs kill -9

# Try again
npm run start:server
```

### Web client shows connection error
- Make sure backend is running on port 3001
- Check `.env.local` has correct URLs
- Try refreshing the page

### Mobile app won't connect
- Make sure your phone and computer are on the same network
- Update `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_SOCKET_URL` in `.env` to use your computer's local IP (not localhost)
- Example: `http://192.168.1.100:3001`

### Dependencies won't install
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules
rm -rf node_modules package-lock.json
rm -rf apps/*/node_modules
rm -rf packages/*/node_modules

# Reinstall
npm install
```

## What's Next?

- Read [README.md](README.md) for full documentation
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment
- See [CONTRIBUTING.md](CONTRIBUTING.md) to contribute

## Quick Commands Reference

```bash
# Development
npm run dev:server      # Start backend in dev mode
npm run dev:web         # Start web client
npm run dev:mobile      # Start mobile app

# Production
npm run build:server    # Build backend
npm run start:server    # Run backend in production
npm run build:web       # Build web client

# Testing
cd apps/server && npm start  # Test backend
```

## Need Help?

- 📖 Full documentation: [README.md](README.md)
- 🐛 Report issues: [GitHub Issues](https://github.com/Taiizor/EmojiTelephone/issues)
- 💬 Discuss: [GitHub Discussions](https://github.com/Taiizor/EmojiTelephone/discussions)

## Game Rules Quick Reference

1. **Lobby**: 3+ players, host starts
2. **Phase 1** (60s): Write a sentence
3. **Phase 2** (60s): Convert someone's sentence to emojis
4. **Phase 3** (60s): Guess what emojis mean
5. **Reveal**: See the hilarious transformations!

Enjoy playing! 🎮🎉
