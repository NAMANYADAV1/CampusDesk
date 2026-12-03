import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { StudentChatRequest, StudentChatResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class ChatService {
  constructor(private readonly http: HttpClient) {}

  reply(request: StudentChatRequest): Observable<StudentChatResponse> {
    return this.http.post<StudentChatResponse>(`${environment.apiBaseUrl}/chat`, request);
  }
}
