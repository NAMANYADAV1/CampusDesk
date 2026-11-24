import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Course, Enrollment, Student } from '../models';
import { CourseService } from '../services/course.service';
import { EnrollmentService } from '../services/enrollment.service';
import { StudentService } from '../services/student.service';
import { getApiErrorMessage } from '../shared/api-error';

@Component({
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">ACADEMIC RECORDS</div><h1>Enrollments<span class="heading-period">.</span></h1><p class="page-subtitle">Connect students with courses and manage registrations.</p></div>
    </div>
    @if (error) { <div class="alert alert-danger" role="alert">{{ error }}</div> }
    @if (notice) { <div class="alert alert-success" role="status">{{ notice }}</div> }
    <div class="row g-3">
      <div class="col-12 col-lg-4">
        <section class="content-card enrollment-form-card">
          <div class="card-heading"><div><h2>Enroll a student</h2><p>Select a student and course</p></div><span class="form-card-icon"><i class="bi bi-person-plus"></i></span></div>
          <form [formGroup]="form" (ngSubmit)="enroll()" novalidate>
            <div class="mb-3">
              <label class="form-label" for="student">Student <span class="required-mark">*</span></label>
              <select id="student" class="form-select" formControlName="studentId" [class.is-invalid]="invalid('studentId')">
                <option [ngValue]="0">Choose a student</option>
                @for (student of students; track student.id) { <option [ngValue]="student.id">{{ student.name }} - {{ student.email }}</option> }
              </select>
              @if (invalid('studentId')) { <div class="invalid-feedback">Select a student.</div> }
            </div>
            <div class="mb-3">
              <label class="form-label" for="course">Course <span class="required-mark">*</span></label>
              <select id="course" class="form-select" formControlName="courseId" [class.is-invalid]="invalid('courseId')">
                <option [ngValue]="0">Choose a course</option>
                @for (course of courses; track course.id) { <option [ngValue]="course.id">{{ course.courseName }}</option> }
              </select>
              @if (invalid('courseId')) { <div class="invalid-feedback">Select a course.</div> }
            </div>
            <div class="mb-4">
              <label class="form-label" for="enrollmentDate">Enrollment date <span class="required-mark">*</span></label>
              <input id="enrollmentDate" type="date" class="form-control" formControlName="enrollmentDate" [class.is-invalid]="invalid('enrollmentDate')">
              @if (invalid('enrollmentDate')) { <div class="invalid-feedback">Select an enrollment date.</div> }
            </div>
            @if (!loadingOptions && (students.length === 0 || courses.length === 0)) {
              <div class="form-hint"><i class="bi bi-info-circle me-1"></i>Add at least one student and one course before enrolling.</div>
            }
            <button type="submit" class="btn btn-primary w-100" [disabled]="saving || loadingOptions || students.length === 0 || courses.length === 0">
              @if (saving) { <span class="spinner-border spinner-border-sm me-2"></span>Enrolling... }
              @else { <i class="bi bi-check2-circle me-2"></i>Confirm enrollment }
            </button>
          </form>
        </section>
      </div>
      <div class="col-12 col-lg-8">
        <section class="content-card">
          <div class="list-toolbar"><div><h2>All enrollments <span class="count-pill">{{ enrollments.length }}</span></h2><p>Current student-course registrations</p></div></div>
          @if (loadingEnrollments || loadingOptions) {
            <div class="loading-state"><span class="spinner-border spinner-border-sm"></span>Loading enrollments...</div>
          } @else if (enrollments.length === 0) {
            <div class="empty-state"><i class="bi bi-card-checklist"></i><strong>No enrollments yet</strong><span>New registrations will appear here.</span></div>
          } @else {
            <div class="table-responsive">
              <table class="table align-middle data-table">
                <thead><tr><th>STUDENT</th><th>COURSE</th><th>ENROLLED ON</th><th class="text-end">ACTION</th></tr></thead>
                <tbody>
                  @for (enrollment of enrollments; track enrollment.id) {
                    <tr>
                      <td><div class="person-cell"><span class="person-avatar">{{ enrollment.studentName.slice(0, 1).toUpperCase() }}</span><strong>{{ enrollment.studentName }}</strong></div></td>
                      <td>{{ enrollment.courseName }}</td>
                      <td>{{ enrollment.enrollmentDate | date:'mediumDate' }}</td>
                      <td class="text-end"><button class="btn btn-sm btn-light action-button danger-action" type="button" aria-label="Remove enrollment" (click)="remove(enrollment)"><i class="bi bi-trash3"></i></button></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>
      </div>
    </div>
  `,
})
export class EnrollmentManagementComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  readonly form = this.formBuilder.nonNullable.group({
    studentId: [0, [Validators.required, Validators.min(1)]],
    courseId: [0, [Validators.required, Validators.min(1)]],
    enrollmentDate: [new Date().toISOString().slice(0, 10), Validators.required],
  });
  students: Student[] = [];
  courses: Course[] = [];
  enrollments: Enrollment[] = [];
  loadingOptions = true;
  loadingEnrollments = true;
  saving = false;
  error = '';
  notice = '';

  constructor(
    private readonly studentService: StudentService,
    private readonly courseService: CourseService,
    private readonly enrollmentService: EnrollmentService,
    private readonly changeDetector: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    forkJoin({
      students: this.studentService.getAll(),
      courses: this.courseService.getAll(),
    }).subscribe({
      next: (data) => {
        this.students = data.students;
        this.courses = data.courses;
        this.loadingOptions = false;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = getApiErrorMessage(error);
        this.loadingOptions = false;
        this.changeDetector.markForCheck();
      },
    });
    this.loadEnrollments();
  }

  invalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  enroll(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving) {
      return;
    }

    this.saving = true;
    this.error = '';
    this.notice = '';
    this.enrollmentService.create(this.form.getRawValue()).subscribe({
      next: (enrollment) => {
        this.enrollments = [enrollment, ...this.enrollments];
        this.notice = `${enrollment.studentName} was enrolled in ${enrollment.courseName}.`;
        this.saving = false;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = getApiErrorMessage(error);
        this.saving = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  remove(enrollment: Enrollment): void {
    if (!window.confirm(`Remove ${enrollment.studentName} from ${enrollment.courseName}?`)) {
      return;
    }

    this.error = '';
    this.notice = '';
    this.enrollmentService.delete(enrollment.id).subscribe({
      next: () => {
        this.enrollments = this.enrollments.filter((item) => item.id !== enrollment.id);
        this.notice = 'Enrollment was removed.';
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = getApiErrorMessage(error);
        this.changeDetector.markForCheck();
      },
    });
  }

  private loadEnrollments(): void {
    this.enrollmentService.getAll().subscribe({
      next: (enrollments) => {
        this.enrollments = enrollments;
        this.loadingEnrollments = false;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = getApiErrorMessage(error);
        this.loadingEnrollments = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}
