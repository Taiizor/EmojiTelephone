# Emoji Telephone - Web Client

Mobile-first web client for Emoji Telephone game using Next.js and React.

## Features

- Mobile-first responsive design (optimized for 320-480px)
- Progressive Web App (PWA) capabilities
- Real-time game synchronization via Socket.IO
- Same game flow as mobile app
- Works on any modern browser

## Development

```bash
# Install dependencies (from root)
npm install

# Run development server
npm run dev:web

# Build for production
npm run build:web

# Start production server
cd apps/web && npm start
```

The web app will be available at `http://localhost:3000`

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXT_PUBLIC_SOCKET_URL` - WebSocket server URL

## Technology Stack

- Next.js 14 (App Router)
- React 18
- TypeScript
- Socket.IO Client
- CSS Modules

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Deployment

The web app can be deployed to:
- Vercel (recommended for Next.js)
- Netlify
- Any Node.js hosting platform

```bash
npm run build
npm start
```
