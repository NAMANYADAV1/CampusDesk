import { HttpErrorResponse } from '@angular/common/http';

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const serverMessage = error.error?.message;
    if (typeof serverMessage === 'string') {
      return serverMessage;
    }

    const problemDetail = error.error?.detail;
    if (typeof problemDetail === 'string') {
      return problemDetail;
    }

    const validationErrors = error.error?.errors;
    if (validationErrors && typeof validationErrors === 'object') {
      for (const messages of Object.values(validationErrors)) {
        if (Array.isArray(messages)) {
          const validationMessage = messages.find((message): message is string => typeof message === 'string');
          if (validationMessage) {
            return validationMessage;
          }
        }
      }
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
