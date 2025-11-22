using EmojiTelephone.Server.Models;
using System.Collections.Concurrent;

namespace EmojiTelephone.Server.Services;

public class RoomService
{
    private readonly ConcurrentDictionary<string, Room> _rooms = new();
    private readonly ConcurrentDictionary<string, string> _roomCodeToId = new();
    private readonly Random _random = new();

    public Room? GetRoom(string roomId)
    {
        _rooms.TryGetValue(roomId, out var room);
        return room;
    }

    public Room? GetRoomByCode(string roomCode)
    {
        if (_roomCodeToId.TryGetValue(roomCode.ToUpper(), out var roomId))
        {
            return GetRoom(roomId);
        }
        return null;
    }

    public Room CreateRoom(string hostPlayerId, string hostNickname)
    {
        var room = new Room
        {
            RoomCode = GenerateRoomCode(),
            HostId = hostPlayerId,
            Status = RoomStatus.Lobby
        };

        var hostPlayer = new Player
        {
            Id = hostPlayerId,
            RoomId = room.Id,
            Nickname = hostNickname,
            IsHost = true,
            Connected = true
        };

        room.Players.Add(hostPlayer);
        _rooms[room.Id] = room;
        _roomCodeToId[room.RoomCode] = room.Id;

        return room;
    }

    public Player? JoinRoom(string roomCode, string playerId, string nickname)
    {
        var room = GetRoomByCode(roomCode);
        if (room == null || room.Status != RoomStatus.Lobby)
        {
            return null;
        }

        // Check if player already exists
        var existingPlayer = room.Players.FirstOrDefault(p => p.Id == playerId);
        if (existingPlayer != null)
        {
            existingPlayer.Connected = true;
            existingPlayer.Nickname = nickname;
            return existingPlayer;
        }

        var player = new Player
        {
            Id = playerId,
            RoomId = room.Id,
            Nickname = nickname,
            IsHost = false,
            Connected = true
        };

        room.Players.Add(player);
        return player;
    }

    public void DisconnectPlayer(string roomId, string playerId)
    {
        var room = GetRoom(roomId);
        if (room == null) return;

        var player = room.Players.FirstOrDefault(p => p.Id == playerId);
        if (player != null)
        {
            player.Connected = false;
        }

        // Clean up empty rooms after some time
        if (room.Players.All(p => !p.Connected))
        {
            _rooms.TryRemove(room.Id, out _);
            _roomCodeToId.TryRemove(room.RoomCode, out _);
        }
    }

    private string GenerateRoomCode()
    {
        const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        string code;
        do
        {
            code = new string(Enumerable.Range(0, 6)
                .Select(_ => chars[_random.Next(chars.Length)])
                .ToArray());
        } while (_roomCodeToId.ContainsKey(code));

        return code;
    }
}
