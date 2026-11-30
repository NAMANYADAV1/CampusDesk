import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserRole } from '../models';
import { AuthService } from '../services/auth.service';
import { getApiErrorMessage } from '../shared/api-error';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth-page">
      <section class="auth-panel">
        <a routerLink="/login" class="auth-brand"><span class="brand-mark"><i class="bi bi-mortarboard-fill"></i></span>Campus<span>Desk</span></a>
        <div class="auth-eyebrow">GET STARTED</div>
        <h1>Create your<br>workspace<span class="heading-period">.</span></h1>
        <p class="auth-copy">Create a student account or register as a teacher with an invitation code.</p>
        @if (error) { <div class="alert alert-danger" role="alert">{{ error }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="mb-3">
            <label class="form-label" for="role">Account type</label>
            <select id="role" class="form-select" formControlName="role">
              <option value="Student">Student</option>
              <option value="Teacher">Teacher</option>
            </select>
          </div>
          @if (form.controls.role.value === 'Teacher') {
            <div class="mb-3">
              <label class="form-label" for="teacherInviteCode">Teacher invitation code</label>
              <input id="teacherInviteCode" type="password" class="form-control" formControlName="teacherInviteCode" autocomplete="off" placeholder="Provided by your administrator">
            </div>
          }
          <div class="mb-3">
            <label class="form-label" for="email">Email address</label>
            <input id="email" type="email" class="form-control" formControlName="email" autocomplete="email" placeholder="you@example.com" [class.is-invalid]="invalid('email')">
            @if (invalid('email')) { <div class="invalid-feedback">Enter a valid email address.</div> }
          </div>
          <div class="mb-4">
            <label class="form-label" for="password">Password</label>
            <input id="password" type="password" class="form-control" formControlName="password" autocomplete="new-password" placeholder="At least 8 characters" [class.is-invalid]="invalid('password')">
            @if (invalid('password')) { <div class="invalid-feedback">Use a password between 8 and 128 characters.</div> }
            <div class="form-text">Your password is securely hashed before it is stored.</div>
          </div>
          <button type="submit" class="btn btn-primary w-100 py-2" [disabled]="loading">
            @if (loading) { <span class="spinner-border spinner-border-sm me-2"></span>Creating account... }
            @else { Create account <i class="bi bi-arrow-right ms-2"></i> }
          </button>
        </form>
        <p class="form-text mt-3">Teacher accounts require an invitation code from an administrator.</p>
        <p class="auth-switch">Already registered? <a routerLink="/login">Sign in</a></p>
      </section>
      <aside class="auth-art">
        <div class="auth-art-orb orb-one"></div><div class="auth-art-orb orb-two"></div>
        <div class="auth-art-content">
          <div class="auth-art-icon"><i class="bi bi-mortarboard-fill"></i></div>
          <div class="auth-art-tag">A BETTER WAY TO ORGANIZE</div>
          <h2>Start with clarity.<br>Grow with confidence.</h2>
          <p>One secure workspace for student profiles, course catalogs, and academic registrations.</p>
          <div class="auth-art-line"></div>
          <div class="auth-art-caption"><i class="bi bi-lock"></i> Passwords are never stored as plain text</div>
        </div>
      </aside>
    </main>
  `,
})
export class RegisterComponent {
  private readonly formBuilder = inject(FormBuilder);
  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
    role: ['Student' as UserRole],
    teacherInviteCode: [''],
  });
  loading = false;
  error = '';

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef,
  ) {}

  invalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading) {
      return;
    }

    const { email, password, role, teacherInviteCode } = this.form.getRawValue();
    if (role === 'Teacher' && !teacherInviteCode.trim()) {
      this.error = 'A teacher invitation code is required. Ask your administrator for it.';
      return;
    }

    this.loading = true;
    this.error = '';
    this.auth.register(email, password, role, teacherInviteCode).subscribe({
      next: () => {
        this.loading = false;
        void this.router.navigate(['/login'], { queryParams: { registered: '1' } });
      },
      error: (error: unknown) => {
        this.error = getApiErrorMessage(error);
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}
