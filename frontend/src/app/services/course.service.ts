import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Course, CourseRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly url = `${environment.apiBaseUrl}/courses`;

  constructor(private readonly http: HttpClient) {}

  getAll(): Observable<Course[]> {
    return this.http.get<Course[]>(this.url);
  }

  getById(id: number): Observable<Course> {
    return this.http.get<Course>(`${this.url}/${id}`);
  }

  create(course: CourseRequest): Observable<Course> {
    return this.http.post<Course>(this.url, course);
  }

  update(id: number, course: CourseRequest): Observable<Course> {
    return this.http.put<Course>(`${this.url}/${id}`, course);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
