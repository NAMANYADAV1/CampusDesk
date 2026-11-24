using Microsoft.EntityFrameworkCore;
using StudentManagement.Api.Data;
using StudentManagement.Api.DTOs;
using StudentManagement.Api.Interfaces;
using StudentManagement.Api.Models;

namespace StudentManagement.Api.Services;

public sealed class CourseService(ApplicationDbContext dbContext) : ICourseService
{
    public async Task<IReadOnlyList<CourseResponse>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await dbContext.Courses
            .AsNoTracking()
            .OrderBy(course => course.CourseName)
            .Select(course => new CourseResponse(
                course.Id, course.CourseName, course.Description, course.Fees,
                course.Enrollments.Count))
            .ToListAsync(cancellationToken);
    }

    public async Task<CourseResponse?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var course = await dbContext.Courses
            .AsNoTracking()
            .Where(course => course.Id == id)
            .Select(course => new CourseResponse(
                course.Id, course.CourseName, course.Description, course.Fees,
                course.Enrollments.Count))
            .SingleOrDefaultAsync(cancellationToken);
        return course;
    }

    public async Task<CourseResponse> CreateAsync(
        CourseRequest request,
        CancellationToken cancellationToken)
    {
        var course = new Course
        {
            CourseName = request.CourseName.Trim(),
            Description = request.Description.Trim(),
            Fees = request.Fees
        };
        dbContext.Courses.Add(course);
        await dbContext.SaveChangesAsync(cancellationToken);
        return new CourseResponse(course.Id, course.CourseName, course.Description, course.Fees, 0);
    }

    public async Task<CourseResponse?> UpdateAsync(
        int id,
        CourseRequest request,
        CancellationToken cancellationToken)
    {
        var course = await dbContext.Courses
            .Include(course => course.Enrollments)
            .SingleOrDefaultAsync(course => course.Id == id, cancellationToken);
        if (course is null)
        {
            return null;
        }

        course.CourseName = request.CourseName.Trim();
        course.Description = request.Description.Trim();
        course.Fees = request.Fees;
        await dbContext.SaveChangesAsync(cancellationToken);
        return ToResponse(course);
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var course = await dbContext.Courses.FindAsync([id], cancellationToken);
        if (course is null)
        {
            return false;
        }

        dbContext.Courses.Remove(course);
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static CourseResponse ToResponse(Course course) =>
        new(course.Id, course.CourseName, course.Description, course.Fees, course.Enrollments.Count);
}
