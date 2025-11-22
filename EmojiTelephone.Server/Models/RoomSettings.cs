namespace EmojiTelephone.Server.Models;

public class RoomSettings
{
    public int SentencesPerPlayer { get; set; } = 1;
    public int EmojiLimit { get; set; } = 10;
    public int MaxSentenceLength { get; set; } = 100;
    public int PhaseTimeSeconds { get; set; } = 60;
}
