using System.ComponentModel.DataAnnotations;

namespace StudentManagement.Api.DTOs;

public sealed class EnrollmentRequest
{
    [Range(1, int.MaxValue)]
    public int StudentId { get; set; }

    [Range(1, int.MaxValue)]
    public int CourseId { get; set; }

    public DateTime EnrollmentDate { get; set; } = DateTime.UtcNow;
}

public sealed record EnrollmentResponse(
    int Id,
    int StudentId,
    string StudentName,
    int CourseId,
    string CourseName,
    DateTime EnrollmentDate);
