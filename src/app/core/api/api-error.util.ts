import { HttpErrorResponse } from '@angular/common/http';
import { ProblemDetails } from './problem-details.model';

export interface UiError {
  title: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

export function mapHttpError(err: unknown): UiError {
  if (!(err instanceof HttpErrorResponse)) {
    return { title: 'Error', message: 'Unexpected error occurred.' };
  }

  const pd = err.error as ProblemDetails;

  const title = pd?.title || 'Request failed';
  const message = pd?.detail || err.message || 'The request could not be processed.';

  return {
    title,
    message,
    fieldErrors: pd?.errors
  };
}
