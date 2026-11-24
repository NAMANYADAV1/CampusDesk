import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Student } from '../models';
import { StudentService } from '../services/student.service';
import { getApiErrorMessage } from '../shared/api-error';

@Component({
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">DIRECTORY</div><h1>Students<span class="heading-period">.</span></h1><p class="page-subtitle">Manage student profiles and contact information.</p></div>
      <a routerLink="/students/new" class="btn btn-primary px-3"><i class="bi bi-plus-lg me-2"></i>Add student</a>
    </div>
    @if (error) { <div class="alert alert-danger" role="alert">{{ error }}</div> }
    @if (notice) { <div class="alert alert-success" role="status">{{ notice }}</div> }
    <section class="content-card">
      <div class="list-toolbar">
        <div><h2>All students <span class="count-pill">{{ students.length }}</span></h2><p>Student records in your workspace</p></div>
        <label class="search-box"><i class="bi bi-search"></i><input aria-label="Search students" type="search" placeholder="Search name or email..." [value]="searchTerm" (input)="searchTerm = $any($event.target).value"></label>
      </div>
      @if (loading) {
        <div class="loading-state"><span class="spinner-border spinner-border-sm"></span>Loading students...</div>
      } @else if (filteredStudents.length === 0) {
        <div class="empty-state"><i class="bi bi-people"></i><strong>{{ searchTerm ? 'No matching students' : 'No students yet' }}</strong><span>{{ searchTerm ? 'Try another name or email address.' : 'Add your first student to get started.' }}</span></div>
      } @else {
        <div class="table-responsive">
          <table class="table align-middle data-table">
            <thead><tr><th>STUDENT</th><th>EMAIL</th><th>PHONE</th><th>DATE OF BIRTH</th><th class="text-end">ACTIONS</th></tr></thead>
            <tbody>
              @for (student of filteredStudents; track student.id) {
                <tr>
                  <td><div class="person-cell"><span class="person-avatar">{{ student.name.slice(0, 1).toUpperCase() }}</span><strong>{{ student.name }}</strong></div></td>
                  <td>{{ student.email }}</td><td>{{ student.phone || '-' }}</td><td>{{ student.dateOfBirth | date:'mediumDate' }}</td>
                  <td class="text-end text-nowrap">
                    <a class="btn btn-sm btn-light action-button" [routerLink]="['/students', student.id, 'edit']" aria-label="Edit student"><i class="bi bi-pencil"></i></a>
                    <button class="btn btn-sm btn-light action-button danger-action ms-1" type="button" aria-label="Delete student" (click)="deleteStudent(student)"><i class="bi bi-trash3"></i></button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
})
export class StudentListComponent implements OnInit {
  students: Student[] = [];
  searchTerm = '';
  loading = true;
  error = '';
  notice = '';

  constructor(
    private readonly studentService: StudentService,
    private readonly changeDetector: ChangeDetectorRef,
  ) {}

  get filteredStudents(): Student[] {
    const search = this.searchTerm.trim().toLocaleLowerCase();
    return this.students.filter((student) =>
      `${student.name} ${student.email}`.toLocaleLowerCase().includes(search),
    );
  }

  ngOnInit(): void {
    this.loadStudents();
  }

  deleteStudent(student: Student): void {
    if (!window.confirm(`Delete ${student.name}? Their enrollments will also be removed.`)) {
      return;
    }

    this.error = '';
    this.notice = '';
    this.studentService.delete(student.id).subscribe({
      next: () => {
        this.students = this.students.filter((item) => item.id !== student.id);
        this.notice = `${student.name} was deleted.`;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = getApiErrorMessage(error);
        this.changeDetector.markForCheck();
      },
    });
  }

  private loadStudents(): void {
    this.studentService.getAll().subscribe({
      next: (students) => {
        this.students = students;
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
