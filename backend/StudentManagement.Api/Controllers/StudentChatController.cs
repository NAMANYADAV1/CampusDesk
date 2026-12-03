using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Api.DTOs;
using StudentManagement.Api.Interfaces;
using StudentManagement.Api.Models;
using StudentManagement.Api.Services;

namespace StudentManagement.Api.Controllers;

[ApiController]
[Authorize(Roles = UserRoles.Student)]
[Route("api/chat")]
public sealed class StudentChatController(IStudentChatService chatService) : ControllerBase
{
    /// <summary>Answers a student question using the recent conversation context.</summary>
    [HttpPost]
    [ProducesResponseType<StudentChatResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status502BadGateway)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status503ServiceUnavailable)]
    public async Task<ActionResult<StudentChatResponse>> Reply(
        StudentChatRequest request,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Message) ||
            request.History.Any(message =>
                string.IsNullOrWhiteSpace(message.Role) ||
                (message.Role != "user" && message.Role != "assistant") ||
                string.IsNullOrWhiteSpace(message.Content)))
        {
            return BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Invalid chat message",
                Detail = "Provide a message and valid user or assistant conversation history."
            });
        }

        if (!chatService.IsConfigured)
        {
            return Problem(
                statusCode: StatusCodes.Status503ServiceUnavailable,
                title: "Student assistant unavailable",
                detail: "The student assistant has not been configured. Please contact an administrator.");
        }

        try
        {
            var reply = await chatService.ReplyAsync(request, cancellationToken);
            return Ok(new StudentChatResponse(reply));
        }
        catch (StudentChatProviderException)
        {
            return Problem(
                statusCode: StatusCodes.Status502BadGateway,
                title: "Assistant provider unavailable",
                detail: "The assistant could not complete your request. Please try again.");
        }
    }
}
