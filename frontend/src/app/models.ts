export interface Student {
  id: number;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  createdAt: string;
}

export interface StudentRequest {
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
}

export interface Course {
  id: number;
  courseName: string;
  description: string;
  fees: number;
  enrollmentCount: number;
}

export interface CourseRequest {
  courseName: string;
  description: string;
  fees: number;
}

export interface Enrollment {
  id: number;
  studentId: number;
  studentName: string;
  courseId: number;
  courseName: string;
  enrollmentDate: string;
}

export interface EnrollmentRequest {
  studentId: number;
  courseId: number;
  enrollmentDate: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  role: UserRole;
  expiresAt: string;
}

export interface StudentChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface StudentChatRequest {
  message: string;
  history: StudentChatMessage[];
}

export interface StudentChatResponse {
  reply: string;
}

export type UserRole = 'Teacher' | 'Student';
