using Microsoft.EntityFrameworkCore;
using StudentManagement.Api.Data;
using StudentManagement.Api.DTOs;
using StudentManagement.Api.Interfaces;
using StudentManagement.Api.Models;

namespace StudentManagement.Api.Services;

public sealed class EnrollmentService(ApplicationDbContext dbContext) : IEnrollmentService
{
    public async Task<IReadOnlyList<EnrollmentResponse>> GetAllAsync(
        CancellationToken cancellationToken)
    {
        return await dbContext.Enrollments
            .AsNoTracking()
            .OrderByDescending(enrollment => enrollment.EnrollmentDate)
            .Select(enrollment => new EnrollmentResponse(
                enrollment.Id, enrollment.StudentId, enrollment.Student.Name,
                enrollment.CourseId, enrollment.Course.CourseName, enrollment.EnrollmentDate))
            .ToListAsync(cancellationToken);
    }

    public async Task<EnrollmentCreateResult> CreateAsync(
        EnrollmentRequest request,
        CancellationToken cancellationToken)
    {
        var student = await dbContext.Students
            .SingleOrDefaultAsync(student => student.Id == request.StudentId, cancellationToken);
        if (student is null)
        {
            return new EnrollmentCreateResult(EnrollmentCreateStatus.StudentNotFound);
        }

        var course = await dbContext.Courses
            .SingleOrDefaultAsync(course => course.Id == request.CourseId, cancellationToken);
        if (course is null)
        {
            return new EnrollmentCreateResult(EnrollmentCreateStatus.CourseNotFound);
        }

        var alreadyEnrolled = await dbContext.Enrollments.AnyAsync(enrollment =>
            enrollment.StudentId == request.StudentId && enrollment.CourseId == request.CourseId,
            cancellationToken);
        if (alreadyEnrolled)
        {
            return new EnrollmentCreateResult(EnrollmentCreateStatus.AlreadyEnrolled);
        }

        var enrollment = new Enrollment
        {
            StudentId = student.Id,
            Student = student,
            CourseId = course.Id,
            Course = course,
            EnrollmentDate = request.EnrollmentDate
        };
        dbContext.Enrollments.Add(enrollment);
        await dbContext.SaveChangesAsync(cancellationToken);

        return new EnrollmentCreateResult(
            EnrollmentCreateStatus.Created,
            ToResponse(enrollment));
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var enrollment = await dbContext.Enrollments.FindAsync([id], cancellationToken);
        if (enrollment is null)
        {
            return false;
        }

        dbContext.Enrollments.Remove(enrollment);
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static EnrollmentResponse ToResponse(Enrollment enrollment) =>
        new(enrollment.Id, enrollment.StudentId, enrollment.Student.Name,
            enrollment.CourseId, enrollment.Course.CourseName, enrollment.EnrollmentDate);
}
