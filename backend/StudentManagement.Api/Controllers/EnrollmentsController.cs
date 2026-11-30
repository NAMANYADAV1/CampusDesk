using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Api.DTOs;
using StudentManagement.Api.Interfaces;
using StudentManagement.Api.Models;

namespace StudentManagement.Api.Controllers;

[ApiController]
[Authorize(Roles = UserRoles.Teacher)]
[Route("api/enrollments")]
public sealed class EnrollmentsController(IEnrollmentService enrollmentService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<EnrollmentResponse>>> GetAll(
        CancellationToken cancellationToken) =>
        Ok(await enrollmentService.GetAllAsync(cancellationToken));

    [HttpPost]
    public async Task<ActionResult<EnrollmentResponse>> Create(
        EnrollmentRequest request,
        CancellationToken cancellationToken)
    {
        var result = await enrollmentService.CreateAsync(request, cancellationToken);
        return result.Status switch
        {
            EnrollmentCreateStatus.Created =>
                StatusCode(StatusCodes.Status201Created, result.Enrollment),
            EnrollmentCreateStatus.StudentNotFound =>
                NotFound(new { message = "The selected student does not exist." }),
            EnrollmentCreateStatus.CourseNotFound =>
                NotFound(new { message = "The selected course does not exist." }),
            EnrollmentCreateStatus.AlreadyEnrolled =>
                Conflict(new { message = "The student is already enrolled in this course." }),
            _ => Problem("The enrollment could not be created.")
        };
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        return await enrollmentService.DeleteAsync(id, cancellationToken)
            ? NoContent()
            : NotFound();
    }
}
