import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CourseRequest } from '../models';
import { CourseService } from '../services/course.service';
import { getApiErrorMessage } from '../shared/api-error';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">COURSE CATALOG</div><h1>{{ isEdit ? 'Edit course' : 'Add course' }}<span class="heading-period">.</span></h1><p class="page-subtitle">{{ isEdit ? 'Update course details and fees.' : 'Create a new course for student enrollment.' }}</p></div>
      <a routerLink="/courses" class="btn btn-light"><i class="bi bi-arrow-left me-2"></i>Back to courses</a>
    </div>
    @if (error) { <div class="alert alert-danger" role="alert">{{ error }}</div> }
    <section class="content-card form-card">
      @if (loading) {
        <div class="loading-state"><span class="spinner-border spinner-border-sm"></span>Loading course...</div>
      } @else {
        <form [formGroup]="form" (ngSubmit)="save()" novalidate>
          <div class="form-section-title"><span class="section-number">01</span><div><h2>Course details</h2><p>Enter the course name, description, and fee.</p></div></div>
          <div class="row g-3">
            <div class="col-12">
              <label class="form-label" for="courseName">Course name <span class="required-mark">*</span></label>
              <input id="courseName" class="form-control" formControlName="courseName" placeholder="e.g. Introduction to Data Science" [class.is-invalid]="invalid('courseName')">
              @if (invalid('courseName')) { <div class="invalid-feedback">Enter a course name between 2 and 120 characters.</div> }
            </div>
            <div class="col-12">
              <label class="form-label" for="description">Description</label>
              <textarea id="description" rows="4" class="form-control" formControlName="description" placeholder="What will students learn?" [class.is-invalid]="invalid('description')"></textarea>
              @if (invalid('description')) { <div class="invalid-feedback">Description cannot exceed 1,000 characters.</div> }
            </div>
            <div class="col-12 col-md-6">
              <label class="form-label" for="fees">Course fee <span class="required-mark">*</span></label>
              <div class="input-group"><span class="input-group-text">$</span><input id="fees" type="number" min="0" step="0.01" class="form-control" formControlName="fees" [class.is-invalid]="invalid('fees')"></div>
              @if (invalid('fees')) { <div class="form-error">Enter a fee of zero or more.</div> }
            </div>
          </div>
          <div class="form-actions">
            <a routerLink="/courses" class="btn btn-light">Cancel</a>
            <button type="submit" class="btn btn-primary px-4" [disabled]="saving">
              @if (saving) { <span class="spinner-border spinner-border-sm me-2"></span>Saving... }
              @else { {{ isEdit ? 'Save changes' : 'Create course' }} }
            </button>
          </div>
        </form>
      }
    </section>
  `,
})
export class CourseFormComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  readonly form = this.formBuilder.nonNullable.group({
    courseName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    description: ['', [Validators.maxLength(1000)]],
    fees: [0, [Validators.required, Validators.min(0), Validators.max(99999999)]],
  });
  readonly courseId: number | null;
  readonly isEdit: boolean;
  loading = false;
  saving = false;
  error = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly courseService: CourseService,
    private readonly changeDetector: ChangeDetectorRef,
  ) {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.courseId = Number.isInteger(id) && id > 0 ? id : null;
    this.isEdit = this.courseId !== null;
  }

  ngOnInit(): void {
    if (!this.courseId) {
      return;
    }

    this.loading = true;
    this.courseService.getById(this.courseId).subscribe({
      next: (course) => {
        this.form.patchValue({
          courseName: course.courseName,
          description: course.description,
          fees: course.fees,
        });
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

  invalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving) {
      return;
    }

    const request: CourseRequest = this.form.getRawValue();
    this.saving = true;
    this.error = '';
    const saveRequest = this.courseId
      ? this.courseService.update(this.courseId, request)
      : this.courseService.create(request);
    saveRequest.subscribe({
      next: () => void this.router.navigate(['/courses']),
      error: (error: unknown) => {
        this.error = getApiErrorMessage(error);
        this.saving = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}
