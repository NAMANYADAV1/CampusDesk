using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Api.DTOs;
using StudentManagement.Api.Interfaces;
using StudentManagement.Api.Models;

namespace StudentManagement.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/courses")]
public sealed class CoursesController(ICourseService courseService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<CourseResponse>>> GetAll(
        CancellationToken cancellationToken) =>
        Ok(await courseService.GetAllAsync(cancellationToken));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CourseResponse>> GetById(int id, CancellationToken cancellationToken)
    {
        var course = await courseService.GetByIdAsync(id, cancellationToken);
        return course is null ? NotFound() : Ok(course);
    }

    [HttpPost]
    [Authorize(Roles = UserRoles.Teacher)]
    public async Task<ActionResult<CourseResponse>> Create(
        CourseRequest request,
        CancellationToken cancellationToken)
    {
        var course = await courseService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = course.Id }, course);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = UserRoles.Teacher)]
    public async Task<ActionResult<CourseResponse>> Update(
        int id,
        CourseRequest request,
        CancellationToken cancellationToken)
    {
        var course = await courseService.UpdateAsync(id, request, cancellationToken);
        return course is null ? NotFound() : Ok(course);
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = UserRoles.Teacher)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        return await courseService.DeleteAsync(id, cancellationToken)
            ? NoContent()
            : NotFound();
    }
}
