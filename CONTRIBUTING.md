# Contributing to Emoji Telephone

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Development Setup

1. **Fork and clone the repository:**
```bash
git clone https://github.com/YOUR-USERNAME/EmojiTelephone.git
cd EmojiTelephone
```

2. **Install dependencies:**
```bash
npm install
```

3. **Build shared package:**
```bash
npm run build --workspace=packages/shared
```

4. **Start development:**
```bash
# Terminal 1: Backend
npm run dev:server

# Terminal 2: Web (optional)
npm run dev:web

# Terminal 3: Mobile (optional)
npm run dev:mobile
```

## Project Structure

```
emoji-telephone/
├── apps/
│   ├── server/         # Backend (Node.js + Express + Socket.IO)
│   ├── mobile/         # Mobile app (React Native + Expo)
│   └── web/            # Web client (Next.js)
├── packages/
│   └── shared/         # Shared TypeScript types and constants
└── package.json        # Root workspace config
```

## Coding Standards

### TypeScript

- Use TypeScript strict mode
- Define types for all function parameters and returns
- Avoid `any` type - use `unknown` if type is truly unknown
- Use interfaces for object shapes
- Export types from `packages/shared` when used across projects

### Code Style

- Use 2 spaces for indentation
- Use single quotes for strings
- Add semicolons
- Use meaningful variable names
- Keep functions small and focused
- Add comments for complex logic

### Git Workflow

1. **Create a feature branch:**
```bash
git checkout -b feature/your-feature-name
```

2. **Make your changes:**
- Write clear commit messages
- Keep commits atomic and focused
- Test your changes

3. **Push and create PR:**
```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

### Commit Messages

Follow conventional commits format:

```
type(scope): description

[optional body]
[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

Examples:
```
feat(mobile): add emoji search functionality
fix(server): handle disconnected players correctly
docs(readme): update installation instructions
```

## Testing

Currently, the project doesn't have automated tests. Contributing test coverage is highly appreciated!

### Manual Testing Checklist

Before submitting a PR, test:

**Backend:**
- [ ] Server starts without errors
- [ ] Room creation works
- [ ] Room joining works
- [ ] Game flow progresses correctly
- [ ] WebSocket connections stable

**Mobile:**
- [ ] App builds without errors
- [ ] Navigation works correctly
- [ ] Forms validate input
- [ ] Real-time updates work
- [ ] UI looks good on different screen sizes

**Web:**
- [ ] Site loads correctly
- [ ] Create/join room works
- [ ] Lobby updates in real-time
- [ ] Responsive on mobile browsers

## Adding Features

### Backend Features

1. Update shared types in `packages/shared/src/types.ts`
2. Update GameService or create new service
3. Add Socket.IO events in SocketService
4. Add REST endpoints if needed
5. Test with mobile/web clients

### Mobile Features

1. Create new screen in `apps/mobile/src/screens/`
2. Add to navigation in `App.tsx`
3. Connect to Socket.IO events
4. Style for mobile-first design
5. Test on iOS and Android

### Web Features

1. Create new page/component in `apps/web/src/`
2. Use mobile-first CSS
3. Connect to Socket.IO
4. Ensure PWA compatibility
5. Test on mobile browsers

## Areas for Contribution

### High Priority

- [ ] Automated tests (Jest, React Testing Library)
- [ ] Error handling improvements
- [ ] Accessibility improvements
- [ ] Performance optimizations
- [ ] Redis integration for production

### Features

- [ ] User accounts and authentication
- [ ] Game history and statistics
- [ ] Custom room settings
- [ ] In-game chat
- [ ] Multiple language support
- [ ] Custom emoji packs
- [ ] Friend lists
- [ ] Leaderboards

### UI/UX

- [ ] Dark mode
- [ ] Better animations
- [ ] Sound effects
- [ ] Tutorial/onboarding
- [ ] Better mobile gestures
- [ ] Improved emoji picker

### Documentation

- [ ] API documentation
- [ ] Component documentation
- [ ] Architecture diagrams
- [ ] Video tutorials
- [ ] Translation to other languages

## Questions?

- Open an issue for bugs or feature requests
- Start a discussion for questions or ideas
- Join our Discord for real-time chat

## Code of Conduct

Be respectful and inclusive. We're all here to have fun and build something cool together!

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
