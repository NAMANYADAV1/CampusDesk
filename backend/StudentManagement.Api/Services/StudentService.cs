using Microsoft.EntityFrameworkCore;
using StudentManagement.Api.Data;
using StudentManagement.Api.DTOs;
using StudentManagement.Api.Interfaces;
using StudentManagement.Api.Models;

namespace StudentManagement.Api.Services;

public sealed class StudentService(ApplicationDbContext dbContext) : IStudentService
{
    public async Task<IReadOnlyList<StudentResponse>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await dbContext.Students
            .AsNoTracking()
            .OrderBy(student => student.Name)
            .Select(student => new StudentResponse(
                student.Id, student.Name, student.Email, student.Phone,
                student.DateOfBirth, student.CreatedAt))
            .ToListAsync(cancellationToken);
    }

    public async Task<StudentResponse?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var student = await dbContext.Students
            .AsNoTracking()
            .SingleOrDefaultAsync(student => student.Id == id, cancellationToken);
        return student is null ? null : ToResponse(student);
    }

    public Task<bool> EmailExistsAsync(
        string email,
        int? exceptId,
        CancellationToken cancellationToken)
    {
        var normalizedEmail = email.Trim();
        return dbContext.Students.AnyAsync(student =>
            student.Email == normalizedEmail && (!exceptId.HasValue || student.Id != exceptId.Value),
            cancellationToken);
    }

    public async Task<StudentResponse> CreateAsync(
        StudentRequest request,
        CancellationToken cancellationToken)
    {
        var student = new Student
        {
            Name = request.Name.Trim(),
            Email = request.Email.Trim(),
            Phone = request.Phone.Trim(),
            DateOfBirth = request.DateOfBirth!.Value,
            CreatedAt = DateTime.UtcNow
        };

        dbContext.Students.Add(student);
        await dbContext.SaveChangesAsync(cancellationToken);
        return ToResponse(student);
    }

    public async Task<StudentResponse?> UpdateAsync(
        int id,
        StudentRequest request,
        CancellationToken cancellationToken)
    {
        var student = await dbContext.Students.FindAsync([id], cancellationToken);
        if (student is null)
        {
            return null;
        }

        student.Name = request.Name.Trim();
        student.Email = request.Email.Trim();
        student.Phone = request.Phone.Trim();
        student.DateOfBirth = request.DateOfBirth!.Value;
        await dbContext.SaveChangesAsync(cancellationToken);
        return ToResponse(student);
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var student = await dbContext.Students.FindAsync([id], cancellationToken);
        if (student is null)
        {
            return false;
        }

        dbContext.Students.Remove(student);
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static StudentResponse ToResponse(Student student) =>
        new(student.Id, student.Name, student.Email, student.Phone,
            student.DateOfBirth, student.CreatedAt);
}
