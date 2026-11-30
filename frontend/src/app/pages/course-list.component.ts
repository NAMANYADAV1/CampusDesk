import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Course } from '../models';
import { AuthService } from '../services/auth.service';
import { CourseService } from '../services/course.service';
import { getApiErrorMessage } from '../shared/api-error';

@Component({
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">COURSE CATALOG</div><h1>{{ isTeacher ? 'Courses' : 'Course catalog' }}<span class="heading-period">.</span></h1><p class="page-subtitle">{{ isTeacher ? 'Create and manage the courses available to students.' : 'Browse the courses available to you.' }}</p></div>
      @if (isTeacher) { <a routerLink="/courses/new" class="btn btn-primary px-3"><i class="bi bi-plus-lg me-2"></i>Add course</a> }
    </div>
    @if (error) { <div class="alert alert-danger" role="alert">{{ error }}</div> }
    @if (notice) { <div class="alert alert-success" role="status">{{ notice }}</div> }
    <section class="content-card">
      <div class="list-toolbar"><div><h2>All courses <span class="count-pill">{{ courses.length }}</span></h2><p>Programs in your course catalog</p></div></div>
      @if (loading) {
        <div class="loading-state"><span class="spinner-border spinner-border-sm"></span>Loading courses...</div>
      } @else if (courses.length === 0) {
        <div class="empty-state"><i class="bi bi-journal-bookmark"></i><strong>No courses yet</strong><span>{{ isTeacher ? 'Add a course to make it available for enrollment.' : 'Your teacher has not added any courses yet.' }}</span></div>
      } @else {
        <div class="table-responsive">
          <table class="table align-middle data-table">
            <thead><tr><th>COURSE</th><th>DESCRIPTION</th><th>FEE</th>@if (isTeacher) { <th>ENROLLED</th><th class="text-end">ACTIONS</th> }</tr></thead>
            <tbody>
              @for (course of courses; track course.id) {
                <tr>
                  <td><div class="course-cell"><span class="course-mark"><i class="bi bi-journal-bookmark"></i></span><strong>{{ course.courseName }}</strong></div></td>
                  <td class="description-cell">{{ course.description || '-' }}</td>
                  <td>{{ course.fees | currency:'USD':'symbol':'1.2-2' }}</td>
                  @if (isTeacher) {
                    <td><span class="count-pill">{{ course.enrollmentCount }}</span></td>
                    <td class="text-end text-nowrap">
                      <a class="btn btn-sm btn-light action-button" [routerLink]="['/courses', course.id, 'edit']" aria-label="Edit course"><i class="bi bi-pencil"></i></a>
                      <button class="btn btn-sm btn-light action-button danger-action ms-1" type="button" aria-label="Delete course" (click)="deleteCourse(course)"><i class="bi bi-trash3"></i></button>
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
})
export class CourseListComponent implements OnInit {
  courses: Course[] = [];
  loading = true;
  error = '';
  notice = '';

  constructor(
    private readonly auth: AuthService,
    private readonly courseService: CourseService,
    private readonly changeDetector: ChangeDetectorRef,
  ) {}

  get isTeacher(): boolean {
    return this.auth.role() === 'Teacher';
  }

  ngOnInit(): void {
    this.loadCourses();
  }

  deleteCourse(course: Course): void {
    if (!window.confirm(`Delete ${course.courseName}? Its enrollments will also be removed.`)) {
      return;
    }

    this.error = '';
    this.notice = '';
    this.courseService.delete(course.id).subscribe({
      next: () => {
        this.courses = this.courses.filter((item) => item.id !== course.id);
        this.notice = `${course.courseName} was deleted.`;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = getApiErrorMessage(error);
        this.changeDetector.markForCheck();
      },
    });
  }

  private loadCourses(): void {
    this.courseService.getAll().subscribe({
      next: (courses) => {
        this.courses = courses;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = getApiErrorMessage(error);
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}
