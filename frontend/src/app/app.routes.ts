import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { guestGuard } from './guest.guard';

export const routes: Routes = [
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./pages/login.component').then((m) => m.LoginComponent) },
  { path: 'register', canActivate: [guestGuard], loadComponent: () => import('./pages/register.component').then((m) => m.RegisterComponent) },
  { path: '', canActivate: [authGuard], loadComponent: () => import('./pages/dashboard.component').then((m) => m.DashboardComponent) },
  { path: 'students', canActivate: [authGuard], loadComponent: () => import('./pages/student-list.component').then((m) => m.StudentListComponent) },
  { path: 'students/new', canActivate: [authGuard], loadComponent: () => import('./pages/student-form.component').then((m) => m.StudentFormComponent) },
  { path: 'students/:id/edit', canActivate: [authGuard], loadComponent: () => import('./pages/student-form.component').then((m) => m.StudentFormComponent) },
  { path: 'courses', canActivate: [authGuard], loadComponent: () => import('./pages/course-list.component').then((m) => m.CourseListComponent) },
  { path: 'courses/new', canActivate: [authGuard], loadComponent: () => import('./pages/course-form.component').then((m) => m.CourseFormComponent) },
  { path: 'courses/:id/edit', canActivate: [authGuard], loadComponent: () => import('./pages/course-form.component').then((m) => m.CourseFormComponent) },
  { path: 'enrollments', canActivate: [authGuard], loadComponent: () => import('./pages/enrollment-management.component').then((m) => m.EnrollmentManagementComponent) },
  { path: '**', redirectTo: '' },
];
