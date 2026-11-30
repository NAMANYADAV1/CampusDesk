using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Api.DTOs;
using StudentManagement.Api.Interfaces;

namespace StudentManagement.Api.Controllers;

[ApiController]
[AllowAnonymous]
[Route("api/auth")]
public sealed class AuthController(IAuthService authService) : ControllerBase
{
    [HttpPost("register")]
    public async Task<IActionResult> Register(
        RegisterRequest request,
        CancellationToken cancellationToken)
    {
        var result = await authService.RegisterAsync(request, cancellationToken);
        return result switch
        {
            RegisterStatus.Created => StatusCode(StatusCodes.Status201Created),
            RegisterStatus.EmailAlreadyExists =>
                Conflict(new { message = "An account with this email already exists." }),
            RegisterStatus.TeacherInviteInvalid =>
                StatusCode(StatusCodes.Status403Forbidden,
                    new { message = "A valid teacher invitation code is required." }),
            _ => Problem("The account could not be created.")
        };
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(
        LoginRequest request,
        CancellationToken cancellationToken)
    {
        var response = await authService.LoginAsync(request, cancellationToken);
        return response is null
            ? Unauthorized(new { message = "Email or password is incorrect." })
            : Ok(response);
    }
}
