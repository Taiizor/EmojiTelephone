namespace EmojiTelephone.Server.Models;

public class Player
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string RoomId { get; set; } = string.Empty;
    public string Nickname { get; set; } = string.Empty;
    public bool IsHost { get; set; }
    public bool Connected { get; set; }
    public string? CurrentSubmission { get; set; }
    public bool HasSubmitted { get; set; }
}
