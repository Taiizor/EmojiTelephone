# Emoji Telephone - Deployment Guide

## Quick Start (Local Development)

### Prerequisites
- .NET 8.0 SDK
- Node.js 20.x or later
- npm 10.x or later

### Running Locally

1. **Start the Backend Server**
   ```bash
   cd EmojiTelephone.Server
   dotnet run
   ```
   Server will start on `http://localhost:5000`

2. **Start the Frontend (in a new terminal)**
   ```bash
   cd emoji-telephone-client
   npm install
   npm start
   ```
   Client will open at `http://localhost:3000`

3. **Open Multiple Browser Windows**
   - To test multiplayer, open `http://localhost:3000` in multiple tabs or browsers
   - Each tab represents a different player

## Testing the Game

### Minimum Test Scenario
1. Open 3 browser tabs to `http://localhost:3000`
2. Tab 1: Create a room (note the room code)
3. Tab 2 & 3: Join using the room code
4. Tab 1 (Host): Start the game
5. Follow the game phases in all tabs

### Expected Flow
- **Phase 1 (60s)**: All players write sentences
- **Phase 2 (60s)**: Players convert assigned sentences to emojis
- **Phase 3 (60s)**: Players guess from assigned emojis
- **Phase 4**: Host controls slideshow of results

## Production Deployment

### Backend Deployment

#### Option 1: Azure App Service
```bash
# Publish the app
cd EmojiTelephone.Server
dotnet publish -c Release -o ./publish

# Deploy to Azure (requires Azure CLI)
az webapp up --name emoji-telephone-api --resource-group MyResourceGroup
```

#### Option 2: Docker
```dockerfile
# Create Dockerfile in EmojiTelephone.Server/
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["EmojiTelephone.Server.csproj", "./"]
RUN dotnet restore
COPY . .
RUN dotnet build -c Release -o /app/build

FROM build AS publish
RUN dotnet publish -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "EmojiTelephone.Server.dll"]
```

```bash
docker build -t emoji-telephone-api .
docker run -p 5000:80 emoji-telephone-api
```

### Frontend Deployment

#### Option 1: Static Hosting (Netlify, Vercel, GitHub Pages)
```bash
cd emoji-telephone-client

# Update API URL for production in src/services/gameService.ts
# Change http://localhost:5000 to your production API URL

npm run build

# Deploy the build folder to your hosting service
```

#### Option 2: Azure Static Web Apps
```bash
cd emoji-telephone-client
npm run build

# Deploy using Azure Static Web Apps CLI
swa deploy --app-location ./build
```

### Environment Configuration

#### Backend (appsettings.Production.json)
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "Cors": {
    "AllowedOrigins": [
      "https://yourdomain.com"
    ]
  }
}
```

#### Frontend
Update `emoji-telephone-client/src/services/gameService.ts`:
```typescript
// For production, use environment variable or config file
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

async connect() {
  this.connection = new signalR.HubConnectionBuilder()
    .withUrl(`${API_URL}/gamehub`)
    .withAutomaticReconnect()
    .build();
  // ...
}
```

Add to `emoji-telephone-client/.env.production`:
```
REACT_APP_API_URL=https://your-api-domain.com
```

## Performance Considerations

### In-Memory Storage Limitations
- Current implementation uses in-memory storage
- Rooms are lost on server restart
- Not suitable for horizontal scaling without modifications

### Recommended Improvements for Production
1. **Add Redis for state storage**
   - Persist rooms across restarts
   - Enable horizontal scaling
   - Share state between server instances

2. **Add Connection ID Mapping**
   - Store connection ID to player ID mapping
   - Handle reconnections gracefully

3. **Add Room Cleanup**
   - Implement background job to clean up old/empty rooms
   - Set room expiration (e.g., 2 hours of inactivity)

## Monitoring and Logging

### Backend Logging
The application uses ASP.NET Core logging. Configure in `appsettings.json`:
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore.SignalR": "Debug",
      "Microsoft.AspNetCore.Http.Connections": "Debug"
    }
  }
}
```

### Frontend Logging
SignalR connection logs are output to browser console in development mode.

## Security Considerations

### Current Implementation
- ✅ No security vulnerabilities found by CodeQL
- ✅ Basic profanity filter in place
- ✅ Input length validation
- ✅ Emoji count validation

### Recommended Additions for Production
1. **Rate Limiting**: Prevent abuse of room creation
2. **Authentication**: Add user accounts for persistent identity
3. **Enhanced Profanity Filter**: Use professional library like bad-words
4. **Room Passwords**: Optional private rooms
5. **HTTPS**: Always use HTTPS in production

## Troubleshooting

### Backend won't start
- Check if port 5000 is already in use: `lsof -i :5000` (Mac/Linux) or `netstat -ano | findstr :5000` (Windows)
- Verify .NET 8.0 is installed: `dotnet --version`

### Frontend can't connect to backend
- Verify backend is running and accessible
- Check CORS configuration in `Program.cs`
- Check browser console for connection errors
- Verify API URL in `gameService.ts` matches backend URL

### Players can't see each other
- Ensure all players have Connected=true in the player list
- Check SignalR connection status in browser dev tools
- Verify room code is correct

### Timer issues
- Client-side timer may drift from server
- Timer is for UI only; server enforces actual deadlines
- Phase transitions happen on server regardless of client timer

## Scaling Guide

### Current Capacity
- Single instance can handle ~100 concurrent rooms
- Each room supports unlimited players (recommended max: 10-12)

### To Scale Beyond Single Instance
1. Add Redis for distributed state management
2. Configure SignalR backplane for Redis
3. Deploy multiple backend instances behind load balancer
4. Update CORS to allow all backend instances

```bash
# Example Redis configuration
dotnet add package Microsoft.AspNetCore.SignalR.StackExchangeRedis

# In Program.cs
services.AddSignalR().AddStackExchangeRedis("your-redis-connection-string");
```

## License
MIT License - See LICENSE file for details
