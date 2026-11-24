using StudentManagement.Api.DTOs;

namespace StudentManagement.Api.Interfaces;

public interface IStudentService
{
    Task<IReadOnlyList<StudentResponse>> GetAllAsync(CancellationToken cancellationToken);
    Task<StudentResponse?> GetByIdAsync(int id, CancellationToken cancellationToken);
    Task<bool> EmailExistsAsync(string email, int? exceptId, CancellationToken cancellationToken);
    Task<StudentResponse> CreateAsync(StudentRequest request, CancellationToken cancellationToken);
    Task<StudentResponse?> UpdateAsync(int id, StudentRequest request, CancellationToken cancellationToken);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken);
}
