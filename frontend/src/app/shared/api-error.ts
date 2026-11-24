import { HttpErrorResponse } from '@angular/common/http';

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const serverMessage = error.error?.message;
    if (typeof serverMessage === 'string') {
      return serverMessage;
    }

    if (error.status === 0) {
      return 'Unable to reach the API. Check that the backend is running.';
    }

    if (error.status === 400) {
      return 'Please check the submitted information and try again.';
    }
  }

  return 'Something went wrong. Please try again.';
}
