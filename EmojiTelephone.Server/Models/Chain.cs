namespace EmojiTelephone.Server.Models;

public class Chain
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string OriginPlayerId { get; set; } = string.Empty;
    public string OriginText { get; set; } = string.Empty;
    public List<ChainStep> Steps { get; set; } = new();
}
