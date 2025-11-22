namespace EmojiTelephone.Server.Models;

public class ChainStep
{
    public int StepOrder { get; set; }
    public StepType Type { get; set; }
    public string PlayerId { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
}

public enum StepType
{
    Text,
    Emoji
}
