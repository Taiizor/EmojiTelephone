namespace EmojiTelephone.Server.Models;

public class Round
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public GamePhase Phase { get; set; } = GamePhase.WriteText;
    public DateTime PhaseEndsAt { get; set; }
    public List<Chain> Chains { get; set; } = new();
    public int CurrentSlideIndex { get; set; } = 0;
}
