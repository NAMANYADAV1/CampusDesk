using StudentManagement.Api.DTOs;

namespace StudentManagement.Api.Interfaces;

public enum RegisterStatus
{
    Created,
    EmailAlreadyExists,
    TeacherInviteInvalid
}

public interface IAuthService
{
    Task<RegisterStatus> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken);
    Task<AuthResponse?> LoginAsync(LoginRequest request, CancellationToken cancellationToken);
}
