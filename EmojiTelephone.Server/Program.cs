using EmojiTelephone.Server.Hubs;
using EmojiTelephone.Server.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddSignalR();
builder.Services.AddSingleton<RoomService>();
builder.Services.AddSingleton<GameService>();

// Add CORS for React app
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

var app = builder.Build();

app.UseCors();

app.MapHub<GameHub>("/gamehub");

app.MapGet("/health", () => new { Status = "OK", Timestamp = DateTime.UtcNow });

app.Run();
