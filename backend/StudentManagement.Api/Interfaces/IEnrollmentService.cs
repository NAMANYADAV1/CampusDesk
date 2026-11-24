using StudentManagement.Api.DTOs;

namespace StudentManagement.Api.Interfaces;

public enum EnrollmentCreateStatus
{
    Created,
    StudentNotFound,
    CourseNotFound,
    AlreadyEnrolled
}

public sealed record EnrollmentCreateResult(
    EnrollmentCreateStatus Status,
    EnrollmentResponse? Enrollment = null);

public interface IEnrollmentService
{
    Task<IReadOnlyList<EnrollmentResponse>> GetAllAsync(CancellationToken cancellationToken);
    Task<EnrollmentCreateResult> CreateAsync(EnrollmentRequest request, CancellationToken cancellationToken);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken);
}
