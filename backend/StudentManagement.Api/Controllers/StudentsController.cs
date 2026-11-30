using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Api.DTOs;
using StudentManagement.Api.Interfaces;
using StudentManagement.Api.Models;

namespace StudentManagement.Api.Controllers;

[ApiController]
[Authorize(Roles = UserRoles.Teacher)]
[Route("api/students")]
public sealed class StudentsController(IStudentService studentService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<StudentResponse>>> GetAll(
        CancellationToken cancellationToken) =>
        Ok(await studentService.GetAllAsync(cancellationToken));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<StudentResponse>> GetById(int id, CancellationToken cancellationToken)
    {
        var student = await studentService.GetByIdAsync(id, cancellationToken);
        return student is null ? NotFound() : Ok(student);
    }

    [HttpPost]
    public async Task<ActionResult<StudentResponse>> Create(
        StudentRequest request,
        CancellationToken cancellationToken)
    {
        if (await studentService.EmailExistsAsync(request.Email, null, cancellationToken))
        {
            return Conflict(new { message = "A student with this email already exists." });
        }

        var student = await studentService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = student.Id }, student);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<StudentResponse>> Update(
        int id,
        StudentRequest request,
        CancellationToken cancellationToken)
    {
        var existingStudent = await studentService.GetByIdAsync(id, cancellationToken);
        if (existingStudent is null)
        {
            return NotFound();
        }

        if (await studentService.EmailExistsAsync(request.Email, id, cancellationToken))
        {
            return Conflict(new { message = "A student with this email already exists." });
        }

        var student = await studentService.UpdateAsync(id, request, cancellationToken);
        return Ok(student);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        return await studentService.DeleteAsync(id, cancellationToken)
            ? NoContent()
            : NotFound();
    }
}
