namespace EmojiTelephone.Server.Models;

public class Room
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string RoomCode { get; set; } = string.Empty;
    public string HostId { get; set; } = string.Empty;
    public RoomStatus Status { get; set; } = RoomStatus.Lobby;
    public RoomSettings Settings { get; set; } = new();
    public List<Player> Players { get; set; } = new();
    public List<Round> Rounds { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
