import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StudentRequest } from '../models';
import { StudentService } from '../services/student.service';
import { getApiErrorMessage } from '../shared/api-error';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">STUDENT DIRECTORY</div><h1>{{ isEdit ? 'Edit student' : 'Add student' }}<span class="heading-period">.</span></h1><p class="page-subtitle">{{ isEdit ? "Update this student's profile information." : 'Create a profile for a new student.' }}</p></div>
      <a routerLink="/students" class="btn btn-light"><i class="bi bi-arrow-left me-2"></i>Back to students</a>
    </div>
    @if (error) { <div class="alert alert-danger" role="alert">{{ error }}</div> }
    <section class="content-card form-card">
      @if (loading) {
        <div class="loading-state"><span class="spinner-border spinner-border-sm"></span>Loading student...</div>
      } @else {
        <form [formGroup]="form" (ngSubmit)="save()" novalidate>
          <div class="form-section-title"><span class="section-number">01</span><div><h2>Personal information</h2><p>Fields marked with * are required.</p></div></div>
          <div class="row g-3">
            <div class="col-12 col-md-6">
              <label class="form-label" for="name">Full name <span class="required-mark">*</span></label>
              <input id="name" class="form-control" formControlName="name" placeholder="e.g. Alex Morgan" autocomplete="name" [class.is-invalid]="invalid('name')">
              @if (invalid('name')) { <div class="invalid-feedback">Enter a name between 2 and 120 characters.</div> }
            </div>
            <div class="col-12 col-md-6">
              <label class="form-label" for="email">Email address <span class="required-mark">*</span></label>
              <input id="email" type="email" class="form-control" formControlName="email" placeholder="alex@example.com" autocomplete="email" [class.is-invalid]="invalid('email')">
              @if (invalid('email')) { <div class="invalid-feedback">Enter a valid email address (maximum 254 characters).</div> }
            </div>
            <div class="col-12 col-md-6">
              <label class="form-label" for="phone">Phone number</label>
              <input id="phone" type="tel" class="form-control" formControlName="phone" placeholder="Optional" autocomplete="tel" [class.is-invalid]="invalid('phone')">
              @if (invalid('phone')) { <div class="invalid-feedback">Phone number cannot exceed 30 characters.</div> }
            </div>
            <div class="col-12 col-md-6">
              <label class="form-label" for="dateOfBirth">Date of birth <span class="required-mark">*</span></label>
              <input id="dateOfBirth" type="date" class="form-control" formControlName="dateOfBirth" [class.is-invalid]="invalid('dateOfBirth')">
              @if (invalid('dateOfBirth')) { <div class="invalid-feedback">Select a date of birth.</div> }
            </div>
          </div>
          <div class="form-actions">
            <a routerLink="/students" class="btn btn-light">Cancel</a>
            <button type="submit" class="btn btn-primary px-4" [disabled]="saving">
              @if (saving) { <span class="spinner-border spinner-border-sm me-2"></span>Saving... }
              @else { {{ isEdit ? 'Save changes' : 'Create student' }} }
            </button>
          </div>
        </form>
      }
    </section>
  `,
})
export class StudentFormComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    phone: ['', [Validators.maxLength(30)]],
    dateOfBirth: ['', Validators.required],
  });
  readonly studentId: number | null;
  readonly isEdit: boolean;
  loading = false;
  saving = false;
  error = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly studentService: StudentService,
    private readonly changeDetector: ChangeDetectorRef,
  ) {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.studentId = Number.isInteger(id) && id > 0 ? id : null;
    this.isEdit = this.studentId !== null;
  }

  ngOnInit(): void {
    if (!this.studentId) {
      return;
    }

    this.loading = true;
    this.studentService.getById(this.studentId).subscribe({
      next: (student) => {
        this.form.patchValue({
          name: student.name,
          email: student.email,
          phone: student.phone,
          dateOfBirth: student.dateOfBirth.slice(0, 10),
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

    const request: StudentRequest = this.form.getRawValue();
    this.saving = true;
    this.error = '';
    const saveRequest = this.studentId
      ? this.studentService.update(this.studentId, request)
      : this.studentService.create(request);
    saveRequest.subscribe({
      next: () => void this.router.navigate(['/students']),
      error: (error: unknown) => {
        this.error = getApiErrorMessage(error);
        this.saving = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}
