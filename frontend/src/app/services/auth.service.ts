import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, UserRole } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'student-management-session';
  private readonly authenticated = signal(this.hasStoredToken());
  readonly isAuthenticated = this.authenticated.asReadonly();
  readonly email = signal(localStorage.getItem('student-management-email') ?? '');
  readonly role = signal<UserRole>(
    localStorage.getItem('student-management-role') === 'Teacher' ? 'Teacher' : 'Student',
  );

  constructor(private readonly http: HttpClient) {}

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiBaseUrl}/auth/login`, { email, password })
      .pipe(tap((response) => this.saveSession(response)));
  }

  register(email: string, password: string, role: UserRole, teacherInviteCode: string): Observable<void> {
    return this.http.post<void>(`${environment.apiBaseUrl}/auth/register`, {
      email,
      password,
      role,
      teacherInviteCode,
    });
  }

  token(): string | null {
    return localStorage.getItem(this.storageKey);
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    localStorage.removeItem('student-management-email');
    localStorage.removeItem('student-management-role');
    this.authenticated.set(false);
    this.email.set('');
    this.role.set('Student');
  }

  private saveSession(response: AuthResponse): void {
    localStorage.setItem(this.storageKey, response.token);
    localStorage.setItem('student-management-email', response.email);
    localStorage.setItem('student-management-role', response.role);
    this.email.set(response.email);
    this.role.set(response.role);
    this.authenticated.set(true);
  }

  private hasStoredToken(): boolean {
    return typeof localStorage !== 'undefined' && !!localStorage.getItem(this.storageKey);
  }
}
