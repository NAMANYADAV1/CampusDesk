using System.ComponentModel.DataAnnotations;
using StudentManagement.Api.Models;

namespace StudentManagement.Api.DTOs;

public sealed class RegisterRequest
{
    [Required]
    [EmailAddress]
    [StringLength(254)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(128, MinimumLength = 8)]
    public string Password { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^(Student|Teacher)$")]
    public string Role { get; set; } = UserRoles.Student;

    [StringLength(256)]
    public string TeacherInviteCode { get; set; } = string.Empty;
}

public sealed class LoginRequest
{
    [Required]
    [EmailAddress]
    [StringLength(254)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(128, MinimumLength = 8)]
    public string Password { get; set; } = string.Empty;
}

public sealed record AuthResponse(string Token, string Email, string Role, DateTimeOffset ExpiresAt);
