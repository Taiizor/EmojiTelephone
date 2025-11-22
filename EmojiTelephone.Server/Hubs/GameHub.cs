using EmojiTelephone.Server.Models;
using EmojiTelephone.Server.Services;
using Microsoft.AspNetCore.SignalR;

namespace EmojiTelephone.Server.Hubs;

public class GameHub : Hub
{
    private readonly RoomService _roomService;
    private readonly GameService _gameService;

    public GameHub(RoomService roomService, GameService gameService)
    {
        _roomService = roomService;
        _gameService = gameService;
    }

    public async Task CreateRoom(string nickname)
    {
        var playerId = Context.ConnectionId;
        var room = _roomService.CreateRoom(playerId, nickname);

        await Groups.AddToGroupAsync(Context.ConnectionId, room.Id);
        await Clients.Caller.SendAsync("RoomCreated", new
        {
            room.Id,
            room.RoomCode,
            PlayerId = playerId
        });

        await BroadcastRoomUpdate(room.Id);
    }

    public async Task JoinRoom(string roomCode, string nickname)
    {
        var playerId = Context.ConnectionId;
        var player = _roomService.JoinRoom(roomCode, playerId, nickname);

        if (player == null)
        {
            await Clients.Caller.SendAsync("Error", "Room not found or game already started");
            return;
        }

        await Groups.AddToGroupAsync(Context.ConnectionId, player.RoomId);
        await Clients.Caller.SendAsync("RoomJoined", new
        {
            RoomId = player.RoomId,
            PlayerId = playerId,
            RoomCode = roomCode
        });

        await BroadcastRoomUpdate(player.RoomId);
    }

    public async Task StartGame(string roomId)
    {
        try
        {
            _gameService.StartGame(roomId);
            await BroadcastRoomUpdate(roomId);
            await Clients.Group(roomId).SendAsync("GameStarted");
        }
        catch (Exception ex)
        {
            await Clients.Caller.SendAsync("Error", ex.Message);
        }
    }

    public async Task SubmitText(string roomId, string text)
    {
        try
        {
            var playerId = Context.ConnectionId;
            _gameService.SubmitText(roomId, playerId, text);
            await BroadcastRoomUpdate(roomId);
        }
        catch (Exception ex)
        {
            await Clients.Caller.SendAsync("Error", ex.Message);
        }
    }

    public async Task SubmitEmoji(string roomId, string emoji)
    {
        try
        {
            var playerId = Context.ConnectionId;
            _gameService.SubmitEmoji(roomId, playerId, emoji);
            await BroadcastRoomUpdate(roomId);
        }
        catch (Exception ex)
        {
            await Clients.Caller.SendAsync("Error", ex.Message);
        }
    }

    public async Task NextSlide(string roomId)
    {
        _gameService.NextSlide(roomId);
        await BroadcastRoomUpdate(roomId);
    }

    public async Task PreviousSlide(string roomId)
    {
        _gameService.PreviousSlide(roomId);
        await BroadcastRoomUpdate(roomId);
    }

    public async Task PlayAgain(string roomId)
    {
        try
        {
            _gameService.PlayAgain(roomId);
            await BroadcastRoomUpdate(roomId);
        }
        catch (Exception ex)
        {
            await Clients.Caller.SendAsync("Error", ex.Message);
        }
    }

    public async Task GetRoomState(string roomId)
    {
        var room = _roomService.GetRoom(roomId);
        if (room != null)
        {
            await Clients.Caller.SendAsync("RoomUpdate", CreateRoomStateDto(room, Context.ConnectionId));
        }
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        // Find and disconnect the player
        // Note: In a real implementation, you'd need to track roomId per connection
        await base.OnDisconnectedAsync(exception);
    }

    private async Task BroadcastRoomUpdate(string roomId)
    {
        var room = _roomService.GetRoom(roomId);
        if (room == null) return;

        // Send personalized state to each player
        foreach (var player in room.Players.Where(p => p.Connected))
        {
            await Clients.Client(player.Id).SendAsync("RoomUpdate", CreateRoomStateDto(room, player.Id));
        }
    }

    private object CreateRoomStateDto(Room room, string playerId)
    {
        var currentRound = room.Rounds.LastOrDefault();
        var player = room.Players.FirstOrDefault(p => p.Id == playerId);

        object? assignment = null;
        if (currentRound != null && player != null)
        {
            var assignedChain = _gameService.GetPlayerAssignment(room, currentRound, playerId);
            if (assignedChain != null)
            {
                if (currentRound.Phase == GamePhase.TextToEmoji)
                {
                    assignment = new { Text = assignedChain.OriginText };
                }
                else if (currentRound.Phase == GamePhase.EmojiToText)
                {
                    var emojiStep = assignedChain.Steps.FirstOrDefault(s => s.Type == StepType.Emoji);
                    assignment = new { Emoji = emojiStep?.Value ?? "" };
                }
            }
        }

        return new
        {
            room.Id,
            room.RoomCode,
            room.Status,
            room.Settings,
            CurrentPlayerId = playerId,
            Players = room.Players.Select(p => new
            {
                p.Id,
                p.Nickname,
                p.IsHost,
                p.Connected,
                p.HasSubmitted
            }),
            CurrentRound = currentRound == null ? null : new
            {
                currentRound.Phase,
                currentRound.PhaseEndsAt,
                currentRound.CurrentSlideIndex,
                Chains = currentRound.Phase == GamePhase.Reveal ? currentRound.Chains.Select(c => new
                {
                    OriginPlayerId = c.OriginPlayerId,
                    OriginPlayerNickname = room.Players.FirstOrDefault(p => p.Id == c.OriginPlayerId)?.Nickname,
                    OriginText = c.OriginText,
                    Steps = c.Steps.Select(s => new
                    {
                        s.Type,
                        PlayerNickname = room.Players.FirstOrDefault(p => p.Id == s.PlayerId)?.Nickname,
                        s.Value
                    })
                }) : null
            },
            Assignment = assignment,
            IsHost = player?.IsHost ?? false
        };
    }
}
