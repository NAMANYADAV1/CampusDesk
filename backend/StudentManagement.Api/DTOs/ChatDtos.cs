using System.ComponentModel.DataAnnotations;

namespace StudentManagement.Api.DTOs;

/// <summary>A student message and the recent conversation context.</summary>
public sealed record StudentChatRequest
{
    [Required, StringLength(2000, MinimumLength = 1)]
    public required string Message { get; init; }

    [MaxLength(12)]
    public List<StudentChatMessage> History { get; init; } = [];
}

/// <summary>A previous user or assistant message in the conversation.</summary>
public sealed record StudentChatMessage
{
    [Required, RegularExpression("^(user|assistant)$")]
    public required string Role { get; init; }

    [Required, StringLength(8000, MinimumLength = 1)]
    public required string Content { get; init; }
}

/// <summary>The assistant's reply to a student.</summary>
public sealed record StudentChatResponse(string Reply);
