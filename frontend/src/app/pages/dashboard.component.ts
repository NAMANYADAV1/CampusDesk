import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CourseService } from '../services/course.service';
import { EnrollmentService } from '../services/enrollment.service';
import { StudentService } from '../services/student.service';
import { AuthService } from '../services/auth.service';
import { Course, Enrollment, Student } from '../models';
import { getApiErrorMessage } from '../shared/api-error';

@Component({
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    @if (!isTeacher) {
      <div class="page-heading">
        <div>
          <div class="eyebrow">STUDENT OVERVIEW</div>
          <h1>Welcome<span class="heading-period">.</span></h1>
          <p class="page-subtitle">Browse the courses available in your learning catalog.</p>
        </div>
        <a routerLink="/courses" class="btn btn-primary px-3"><i class="bi bi-journal-bookmark me-2"></i>Browse courses</a>
      </div>
      @if (error) {
        <div class="alert alert-danger" role="alert">{{ error }}</div>
      }
      <section class="content-card">
        <div class="card-heading">
          <div><h2>Course catalog</h2><p>Courses currently available to students</p></div>
          <a routerLink="/courses" class="text-link">View catalog <i class="bi bi-arrow-up-right"></i></a>
        </div>
        @if (loading) {
          <div class="loading-state"><span class="spinner-border spinner-border-sm"></span>Loading courses...</div>
        } @else {
          <div class="stat-value">{{ courses.length }}</div>
          <div class="stat-foot"><span class="status-dot violet-dot"></span>Available courses</div>
        }
      </section>
    } @else {
    <div class="page-heading">
      <div>
        <div class="eyebrow">OVERVIEW</div>
        <h1>Good day<span class="heading-period">.</span></h1>
        <p class="page-subtitle">A snapshot of your student administration workspace.</p>
      </div>
      <a routerLink="/students/new" class="btn btn-primary px-3"><i class="bi bi-plus-lg me-2"></i>Add student</a>
    </div>

    @if (error) {
      <div class="alert alert-danger" role="alert">{{ error }}</div>
    }

    <div class="row g-3 stat-grid">
      <div class="col-12 col-md-4">
        <article class="stat-card">
          <div class="stat-icon blue"><i class="bi bi-people"></i></div>
          <div class="stat-label">Total students</div>
          @if (loading) { <div class="placeholder-glow"><span class="placeholder col-5"></span></div> }
          @else { <div class="stat-value">{{ students.length }}</div> }
          <div class="stat-foot"><span class="status-dot blue-dot"></span>Registered students</div>
        </article>
      </div>
      <div class="col-12 col-md-4">
        <article class="stat-card">
          <div class="stat-icon violet"><i class="bi bi-journal-bookmark"></i></div>
          <div class="stat-label">Active courses</div>
          @if (loading) { <div class="placeholder-glow"><span class="placeholder col-5"></span></div> }
          @else { <div class="stat-value">{{ courses.length }}</div> }
          <div class="stat-foot"><span class="status-dot violet-dot"></span>Available programs</div>
        </article>
      </div>
      <div class="col-12 col-md-4">
        <article class="stat-card">
          <div class="stat-icon green"><i class="bi bi-card-checklist"></i></div>
          @if (loading) { <div class="placeholder-glow"><span class="placeholder col-5"></span></div> }
          @else { <div class="stat-value">{{ enrollments.length }}</div> }
          <div class="stat-label">Enrollments</div>
          <div class="stat-foot"><span class="status-dot green-dot"></span>Course registrations</div>
        </article>
      </div>
    </div>

    <div class="row g-3 mt-2">
      <div class="col-12 col-lg-7">
        <section class="content-card h-100">
          <div class="card-heading">
            <div><h2>Recent students</h2><p>Latest additions to your student directory</p></div>
            <a routerLink="/students" class="text-link">View all <i class="bi bi-arrow-up-right"></i></a>
          </div>
          @if (loading) {
            <div class="loading-state"><span class="spinner-border spinner-border-sm"></span>Loading students...</div>
          } @else if (students.length === 0) {
            <div class="empty-state"><i class="bi bi-person-plus"></i><strong>No students yet</strong><span>Add a student to start building your directory.</span></div>
          } @else {
            <div class="table-responsive">
              <table class="table align-middle dashboard-table">
                <thead><tr><th>STUDENT</th><th>EMAIL</th><th>ADDED</th></tr></thead>
                <tbody>
                  @for (student of recentStudents; track student.id) {
                    <tr>
                      <td><div class="person-cell"><span class="person-avatar">{{ student.name.slice(0, 1).toUpperCase() }}</span><strong>{{ student.name }}</strong></div></td>
                      <td class="muted-cell">{{ student.email }}</td>
                      <td class="muted-cell">{{ student.createdAt | date:'mediumDate' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>
      </div>
      <div class="col-12 col-lg-5">
        <section class="content-card h-100">
          <div class="card-heading">
            <div><h2>Quick actions</h2><p>Jump into your day-to-day tasks</p></div>
          </div>
          <div class="quick-actions">
            <a routerLink="/students/new"><span class="action-icon blue"><i class="bi bi-person-plus"></i></span><span><strong>Add a student</strong><small>Create a student profile</small></span><i class="bi bi-chevron-right action-arrow"></i></a>
            <a routerLink="/courses/new"><span class="action-icon violet"><i class="bi bi-journal-plus"></i></span><span><strong>Create a course</strong><small>Add a course to your catalog</small></span><i class="bi bi-chevron-right action-arrow"></i></a>
            <a routerLink="/enrollments"><span class="action-icon green"><i class="bi bi-person-check"></i></span><span><strong>Manage enrollments</strong><small>Enroll students in courses</small></span><i class="bi bi-chevron-right action-arrow"></i></a>
          </div>
        </section>
      </div>
    </div>
    }
  `,
})
export class DashboardComponent implements OnInit {
  students: Student[] = [];
  courses: Course[] = [];
  enrollments: Enrollment[] = [];
  loading = true;
  error = '';

  constructor(
    private readonly auth: AuthService,
    private readonly studentService: StudentService,
    private readonly courseService: CourseService,
    private readonly enrollmentService: EnrollmentService,
    private readonly changeDetector: ChangeDetectorRef,
  ) {}

  get isTeacher(): boolean {
    return this.auth.role() === 'Teacher';
  }

  get recentStudents(): Student[] {
    return [...this.students]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5);
  }

  ngOnInit(): void {
    if (!this.isTeacher) {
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
      return;
    }

    forkJoin({
      students: this.studentService.getAll(),
      courses: this.courseService.getAll(),
      enrollments: this.enrollmentService.getAll(),
    }).subscribe({
      next: (data) => {
        this.students = data.students;
        this.courses = data.courses;
        this.enrollments = data.enrollments;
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
