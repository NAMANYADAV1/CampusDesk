import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Enrollment, EnrollmentRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class EnrollmentService {
  private readonly url = `${environment.apiBaseUrl}/enrollments`;

  constructor(private readonly http: HttpClient) {}

  getAll(): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(this.url);
  }

  create(enrollment: EnrollmentRequest): Observable<Enrollment> {
    return this.http.post<Enrollment>(this.url, enrollment);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
