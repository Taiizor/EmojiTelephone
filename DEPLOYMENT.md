# Deployment Guide - Emoji Telephone

This guide covers deploying the Emoji Telephone game to production.

## Architecture Overview

The application consists of three components:
1. **Backend Server** - Node.js REST API + WebSocket server
2. **Mobile App** - React Native app (iOS/Android)
3. **Web Client** - Next.js web application

## Prerequisites

- Node.js 18+ installed
- npm 9+ installed
- For mobile: Expo account and EAS CLI
- Production server with Node.js support
- Domain name (optional but recommended)

## Backend Deployment

### Option 1: Traditional VPS/Cloud (DigitalOcean, AWS EC2, etc.)

1. **Prepare the server:**
```bash
# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2
```

2. **Clone and build:**
```bash
git clone https://github.com/Taiizor/EmojiTelephone.git
cd EmojiTelephone
npm install
npm run build --workspace=packages/shared
npm run build:server
```

3. **Configure environment:**
```bash
cd apps/server
cp .env.example .env
# Edit .env:
# PORT=3001
# CLIENT_URL=https://your-domain.com
# NODE_ENV=production
```

4. **Start with PM2:**
```bash
pm2 start dist/index.js --name emoji-telephone
pm2 save
pm2 startup
```

5. **Set up Nginx reverse proxy:**
```nginx
server {
    listen 80;
    server_name api.your-domain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

6. **Enable SSL with Let's Encrypt:**
```bash
sudo certbot --nginx -d api.your-domain.com
```

### Option 2: Heroku

1. **Create Heroku app:**
```bash
heroku create emoji-telephone-api
```

2. **Add Procfile:**
```
web: cd apps/server && npm start
```

3. **Deploy:**
```bash
git push heroku main
```

4. **Configure environment:**
```bash
heroku config:set NODE_ENV=production
heroku config:set CLIENT_URL=https://your-web-app.vercel.app
```

### Option 3: Railway/Render

Both platforms auto-detect Node.js apps:
1. Connect your GitHub repository
2. Set build command: `npm install && npm run build --workspace=packages/shared && npm run build:server`
3. Set start command: `cd apps/server && npm start`
4. Configure environment variables

## Web Client Deployment

### Vercel (Recommended for Next.js)

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Deploy from web directory:**
```bash
cd apps/web
vercel --prod
```

3. **Configure environment variables in Vercel dashboard:**
- `NEXT_PUBLIC_API_URL`: https://api.your-domain.com/api
- `NEXT_PUBLIC_SOCKET_URL`: https://api.your-domain.com

### Netlify

1. **Build settings:**
- Base directory: `apps/web`
- Build command: `npm run build`
- Publish directory: `apps/web/.next`

2. **Environment variables:**
- Same as Vercel above

### Self-hosted

```bash
cd apps/web
npm run build
npm start
```

Use PM2 or similar process manager.

## Mobile App Deployment

### iOS App Store

1. **Configure app.json:**
```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.yourdomain.emojitelephone",
      "buildNumber": "1.0.0"
    }
  }
}
```

2. **Build with EAS:**
```bash
cd apps/mobile
eas build --platform ios
```

3. **Submit to App Store:**
```bash
eas submit --platform ios
```

### Google Play Store

1. **Configure app.json:**
```json
{
  "expo": {
    "android": {
      "package": "com.yourdomain.emojitelephone",
      "versionCode": 1
    }
  }
}
```

2. **Build with EAS:**
```bash
eas build --platform android
```

3. **Submit to Play Store:**
```bash
eas submit --platform android
```

## Production Considerations

### Backend Optimizations

1. **Replace in-memory store with Redis:**
```typescript
// Install Redis client
npm install redis

// Update GameStore to use Redis
import { createClient } from 'redis';
const redis = createClient({ url: process.env.REDIS_URL });
```

2. **Add rate limiting:**
```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

app.use('/api', limiter);
```

3. **Add logging:**
```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

4. **Enable CORS properly:**
```typescript
app.use(cors({
  origin: [
    'https://your-web-app.com',
    'https://www.your-web-app.com'
  ],
  credentials: true
}));
```

### Mobile App Updates

- Use Expo OTA updates for quick fixes
- Test thoroughly before releasing to stores
- Monitor crash reports with Sentry or similar

### Monitoring

1. **Backend:**
- Use PM2 monitoring or New Relic
- Set up health check monitoring (UptimeRobot, Pingdom)
- Monitor error rates and response times

2. **Web/Mobile:**
- Google Analytics or Mixpanel for usage
- Sentry for error tracking
- LogRocket for session replay

### Scaling

When you need to scale:

1. **Horizontal scaling:**
- Add Redis for session storage
- Use Redis Pub/Sub for Socket.IO clustering
- Load balance across multiple server instances

2. **Database migration:**
- Move from in-memory to PostgreSQL
- Store game history and user profiles
- Add caching layer

3. **CDN:**
- Use CloudFlare or AWS CloudFront
- Serve static assets efficiently
- Reduce server load

## Security Checklist

- [ ] Enable HTTPS everywhere
- [ ] Set proper CORS origins
- [ ] Add rate limiting
- [ ] Validate all user inputs
- [ ] Sanitize user-generated content
- [ ] Keep dependencies updated
- [ ] Use environment variables for secrets
- [ ] Enable CSP headers
- [ ] Add authentication (for future features)
- [ ] Monitor for security vulnerabilities

## Backup Strategy

Since the MVP uses in-memory storage:
- Games are ephemeral (lost on restart)
- No backup needed for MVP

For production with persistent storage:
- Daily database backups
- Point-in-time recovery capability
- Test restore procedures regularly

## Cost Estimates (Monthly)

**Minimal Setup:**
- Backend: $5-10 (Railway/Render free tier or small VPS)
- Web: $0 (Vercel/Netlify free tier)
- Mobile: $0 (after initial $99/year Apple + $25 one-time Google)
- **Total: $5-10/month**

**Production Setup:**
- Backend: $20-50 (dedicated server or cloud)
- Redis: $15-30 (managed Redis)
- Web: $20 (Vercel Pro for better performance)
- CDN: $10-20
- Monitoring: $10-20
- **Total: $75-150/month**

## Support

For issues or questions:
- GitHub Issues: https://github.com/Taiizor/EmojiTelephone/issues
- Email: [your-email]
- Discord: [your-discord]
