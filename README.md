# EmojiTelephone

🎮 A hilarious browser-based party game where players write sentences, convert them to emojis, and guess what the emojis mean!

## About

Emoji Telephone is a multiplayer party game inspired by the classic "telephone game". Players take turns:

1. **Writing a sentence** - Come up with a creative, funny, or weird sentence
2. **Converting to emojis** - Use emojis to represent someone else's sentence
3. **Guessing from emojis** - Interpret what someone else's emojis mean
4. **Revealing the results** - See how the sentences evolved through the chain!

## Features

- 🌐 Browser-based - No installation required
- 🎭 Room-based multiplayer - Create a room and share the code
- ⏱️ Timed phases - Keep the game moving
- 📱 Mobile-friendly - Play on any device
- 🎨 Emoji picker - Easy emoji selection
- 🔄 Play again - Quick restart for multiple rounds

## Getting Started

### Prerequisites

- .NET 8.0 SDK
- Node.js 20.x or later
- npm 10.x or later

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Taiizor/EmojiTelephone.git
cd EmojiTelephone
```

2. Start the backend server:
```bash
cd EmojiTelephone.Server
dotnet run
```

The server will start on `http://localhost:5000`

3. In a new terminal, start the frontend:
```bash
cd emoji-telephone-client
npm install
npm start
```

The client will open at `http://localhost:3000`

## How to Play

1. **Create or Join a Room**
   - One player creates a room and gets a room code
   - Other players join using the room code
   - Minimum 3 players required

2. **Write Phase**
   - Everyone writes a creative sentence

3. **Text to Emoji Phase**
   - Each player gets someone else's sentence
   - Use emojis to represent it (max 10 emojis)

4. **Emoji to Text Phase**
   - Each player gets someone else's emojis
   - Guess what sentence they represent

5. **Results**
   - See the hilarious evolution of each sentence!
   - Host controls the slideshow

## Technology Stack

### Backend
- ASP.NET Core 8.0
- SignalR for real-time communication
- In-memory data storage

### Frontend
- React 18 with TypeScript
- SignalR client
- Emoji Picker React
- CSS3 with responsive design

## Project Structure

```
EmojiTelephone/
├── EmojiTelephone.Server/     # Backend API
│   ├── Models/                # Data models
│   ├── Services/              # Business logic
│   ├── Hubs/                  # SignalR hub
│   └── Program.cs             # Entry point
├── emoji-telephone-client/    # Frontend React app
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── contexts/          # React context
│   │   ├── services/          # SignalR service
│   │   └── types.ts           # TypeScript types
│   └── package.json
└── README.md
```

## Game Rules

- **Sentence length**: Max 100 characters
- **Emoji limit**: Max 10 emojis per submission
- **Phase time**: 60 seconds per phase
- **Minimum players**: 3
- **Basic profanity filter**: Included

## Contributing

This is an MVP (Minimum Viable Product). Future improvements could include:
- User accounts and profiles
- Multiple rounds with scoring
- Custom room settings
- Chat system
- Advanced moderation tools
- Multiple language support

## License

This project is open source and available under the MIT License.
