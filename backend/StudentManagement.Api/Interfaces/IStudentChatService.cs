using StudentManagement.Api.DTOs;

namespace StudentManagement.Api.Interfaces;

public interface IStudentChatService
{
    bool IsConfigured { get; }
    Task<string> ReplyAsync(StudentChatRequest request, CancellationToken cancellationToken);
}
