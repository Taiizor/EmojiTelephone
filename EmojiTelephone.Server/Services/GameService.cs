using EmojiTelephone.Server.Models;

namespace EmojiTelephone.Server.Services;

public class GameService
{
    private readonly RoomService _roomService;
    private readonly Random _random = new();

    public GameService(RoomService roomService)
    {
        _roomService = roomService;
    }

    public void StartGame(string roomId)
    {
        var room = _roomService.GetRoom(roomId);
        if (room == null || room.Status != RoomStatus.Lobby)
        {
            throw new InvalidOperationException("Cannot start game");
        }

        var round = new Round
        {
            Phase = GamePhase.WriteText,
            PhaseEndsAt = DateTime.UtcNow.AddSeconds(room.Settings.PhaseTimeSeconds)
        };

        // Initialize chains for each player
        foreach (var player in room.Players.Where(p => p.Connected))
        {
            var chain = new Chain
            {
                OriginPlayerId = player.Id
            };
            round.Chains.Add(chain);
            player.HasSubmitted = false;
            player.CurrentSubmission = null;
        }

        room.Rounds.Add(round);
        room.Status = RoomStatus.InRound;
    }

    public void SubmitText(string roomId, string playerId, string text)
    {
        var room = _roomService.GetRoom(roomId);
        if (room == null || room.Status != RoomStatus.InRound)
        {
            throw new InvalidOperationException("Invalid room state");
        }

        var currentRound = room.Rounds.LastOrDefault();
        if (currentRound == null)
        {
            throw new InvalidOperationException("No active round");
        }

        var player = room.Players.FirstOrDefault(p => p.Id == playerId);
        if (player == null)
        {
            throw new InvalidOperationException("Player not found");
        }

        // Sanitize text
        text = SanitizeText(text, room.Settings.MaxSentenceLength);

        player.CurrentSubmission = text;
        player.HasSubmitted = true;

        if (currentRound.Phase == GamePhase.WriteText)
        {
            var chain = currentRound.Chains.FirstOrDefault(c => c.OriginPlayerId == playerId);
            if (chain != null)
            {
                chain.OriginText = text;
            }
        }
        else if (currentRound.Phase == GamePhase.EmojiToText)
        {
            // Find the chain assigned to this player
            var assignment = GetPlayerAssignment(room, currentRound, playerId);
            if (assignment != null)
            {
                assignment.Steps.Add(new ChainStep
                {
                    StepOrder = assignment.Steps.Count,
                    Type = StepType.Text,
                    PlayerId = playerId,
                    Value = text
                });
            }
        }

        CheckAndAdvancePhase(room);
    }

    public void SubmitEmoji(string roomId, string playerId, string emoji)
    {
        var room = _roomService.GetRoom(roomId);
        if (room == null || room.Status != RoomStatus.InRound)
        {
            throw new InvalidOperationException("Invalid room state");
        }

        var currentRound = room.Rounds.LastOrDefault();
        if (currentRound == null || currentRound.Phase != GamePhase.TextToEmoji)
        {
            throw new InvalidOperationException("Not in emoji phase");
        }

        var player = room.Players.FirstOrDefault(p => p.Id == playerId);
        if (player == null)
        {
            throw new InvalidOperationException("Player not found");
        }

        // Validate emoji count
        var emojiCount = CountEmojis(emoji);
        if (emojiCount > room.Settings.EmojiLimit)
        {
            throw new InvalidOperationException($"Too many emojis (max {room.Settings.EmojiLimit})");
        }

        player.CurrentSubmission = emoji;
        player.HasSubmitted = true;

        var assignment = GetPlayerAssignment(room, currentRound, playerId);
        if (assignment != null)
        {
            assignment.Steps.Add(new ChainStep
            {
                StepOrder = assignment.Steps.Count,
                Type = StepType.Emoji,
                PlayerId = playerId,
                Value = emoji
            });
        }

        CheckAndAdvancePhase(room);
    }

    public Chain? GetPlayerAssignment(Room room, Round round, string playerId)
    {
        var playerIndex = room.Players.FindIndex(p => p.Id == playerId);
        if (playerIndex == -1) return null;

        var chains = round.Chains.ToList();
        if (chains.Count == 0) return null;

        int assignedChainIndex;

        if (round.Phase == GamePhase.TextToEmoji)
        {
            // Each player gets the next player's chain
            assignedChainIndex = (playerIndex + 1) % chains.Count;
        }
        else if (round.Phase == GamePhase.EmojiToText)
        {
            // Each player gets the chain two positions ahead
            assignedChainIndex = (playerIndex + 2) % chains.Count;
        }
        else
        {
            return null;
        }

        return chains[assignedChainIndex];
    }

    private void CheckAndAdvancePhase(Room room)
    {
        var currentRound = room.Rounds.LastOrDefault();
        if (currentRound == null) return;

        var connectedPlayers = room.Players.Where(p => p.Connected).ToList();
        var allSubmitted = connectedPlayers.All(p => p.HasSubmitted);

        if (allSubmitted || DateTime.UtcNow >= currentRound.PhaseEndsAt)
        {
            AdvancePhase(room);
        }
    }

    private void AdvancePhase(Room room)
    {
        var currentRound = room.Rounds.LastOrDefault();
        if (currentRound == null) return;

        // Reset submissions for next phase
        foreach (var player in room.Players)
        {
            player.HasSubmitted = false;
            player.CurrentSubmission = null;
        }

        switch (currentRound.Phase)
        {
            case GamePhase.WriteText:
                currentRound.Phase = GamePhase.TextToEmoji;
                currentRound.PhaseEndsAt = DateTime.UtcNow.AddSeconds(room.Settings.PhaseTimeSeconds);
                break;

            case GamePhase.TextToEmoji:
                currentRound.Phase = GamePhase.EmojiToText;
                currentRound.PhaseEndsAt = DateTime.UtcNow.AddSeconds(room.Settings.PhaseTimeSeconds);
                break;

            case GamePhase.EmojiToText:
                currentRound.Phase = GamePhase.Reveal;
                room.Status = RoomStatus.ShowingResults;
                currentRound.CurrentSlideIndex = 0;
                break;
        }
    }

    public void NextSlide(string roomId)
    {
        var room = _roomService.GetRoom(roomId);
        if (room == null) return;

        var currentRound = room.Rounds.LastOrDefault();
        if (currentRound == null || currentRound.Phase != GamePhase.Reveal) return;

        if (currentRound.CurrentSlideIndex < currentRound.Chains.Count - 1)
        {
            currentRound.CurrentSlideIndex++;
        }
    }

    public void PreviousSlide(string roomId)
    {
        var room = _roomService.GetRoom(roomId);
        if (room == null) return;

        var currentRound = room.Rounds.LastOrDefault();
        if (currentRound == null || currentRound.Phase != GamePhase.Reveal) return;

        if (currentRound.CurrentSlideIndex > 0)
        {
            currentRound.CurrentSlideIndex--;
        }
    }

    public void PlayAgain(string roomId)
    {
        var room = _roomService.GetRoom(roomId);
        if (room == null || room.Status != RoomStatus.ShowingResults)
        {
            throw new InvalidOperationException("Cannot restart game");
        }

        room.Status = RoomStatus.Lobby;
        room.Rounds.Clear();

        foreach (var player in room.Players)
        {
            player.HasSubmitted = false;
            player.CurrentSubmission = null;
        }
    }

    private string SanitizeText(string text, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return "...";
        }

        text = text.Trim();
        if (text.Length > maxLength)
        {
            text = text.Substring(0, maxLength);
        }

        // Basic profanity filter - in production, use a proper library
        var badWords = new[] { "badword1", "badword2" }; // Placeholder
        foreach (var word in badWords)
        {
            text = text.Replace(word, new string('*', word.Length), StringComparison.OrdinalIgnoreCase);
        }

        return text;
    }

    private int CountEmojis(string text)
    {
        // Simple emoji counting - count characters that are likely emojis
        // This is a simplified approach; in production, use a proper emoji library
        int count = 0;
        for (int i = 0; i < text.Length; i++)
        {
            if (char.IsHighSurrogate(text[i]) && i + 1 < text.Length && char.IsLowSurrogate(text[i + 1]))
            {
                count++;
                i++; // Skip the low surrogate
            }
            else if (char.GetUnicodeCategory(text[i]) == System.Globalization.UnicodeCategory.OtherSymbol)
            {
                count++;
            }
        }
        return count;
    }
}
