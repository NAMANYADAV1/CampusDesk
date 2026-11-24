import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { getApiErrorMessage } from '../shared/api-error';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth-page">
      <section class="auth-panel">
        <a routerLink="/login" class="auth-brand"><span class="brand-mark"><i class="bi bi-mortarboard-fill"></i></span>Campus<span>Desk</span></a>
        <div class="auth-eyebrow">WELCOME BACK</div>
        <h1>Sign in to your<br>workspace<span class="heading-period">.</span></h1>
        <p class="auth-copy">Manage your students, courses, and enrollments in one place.</p>
        @if (registered) { <div class="alert alert-success" role="status">Account created. Sign in with your new credentials.</div> }
        @if (error) { <div class="alert alert-danger" role="alert">{{ error }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="mb-3">
            <label class="form-label" for="email">Email address</label>
            <input id="email" type="email" class="form-control" formControlName="email" autocomplete="email" placeholder="you@example.com" [class.is-invalid]="invalid('email')">
            @if (invalid('email')) { <div class="invalid-feedback">Enter a valid email address.</div> }
          </div>
          <div class="mb-4">
            <label class="form-label" for="password">Password</label>
            <input id="password" type="password" class="form-control" formControlName="password" autocomplete="current-password" placeholder="At least 8 characters" [class.is-invalid]="invalid('password')">
            @if (invalid('password')) { <div class="invalid-feedback">Password must be at least 8 characters.</div> }
          </div>
          <button type="submit" class="btn btn-primary w-100 py-2" [disabled]="loading">
            @if (loading) { <span class="spinner-border spinner-border-sm me-2"></span>Signing in... }
            @else { Sign in <i class="bi bi-arrow-right ms-2"></i> }
          </button>
        </form>
        <p class="auth-switch">New to CampusDesk? <a routerLink="/register">Create an account</a></p>
      </section>
      <aside class="auth-art">
        <div class="auth-art-orb orb-one"></div><div class="auth-art-orb orb-two"></div>
        <div class="auth-art-content">
          <div class="auth-art-icon"><i class="bi bi-mortarboard-fill"></i></div>
          <div class="auth-art-tag">STUDENT MANAGEMENT</div>
          <h2>Everything in sync.<br>Everyone on track.</h2>
          <p>A clear view of your academic community, from the first profile to the latest enrollment.</p>
          <div class="auth-art-line"></div>
          <div class="auth-art-caption"><i class="bi bi-shield-lock"></i> Secure access to your workspace</div>
        </div>
      </aside>
    </main>
  `,
})
export class LoginComponent {
  private readonly formBuilder = inject(FormBuilder);
  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
  });
  loading = false;
  error = '';
  readonly registered: boolean;

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
    route: ActivatedRoute,
    private readonly changeDetector: ChangeDetectorRef,
  ) {
    this.registered = route.snapshot.queryParamMap.has('registered');
  }

  invalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading) {
      return;
    }

    this.loading = true;
    this.error = '';
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => void this.router.navigate(['/']),
      error: (error: unknown) => {
        this.error = getApiErrorMessage(error);
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}
