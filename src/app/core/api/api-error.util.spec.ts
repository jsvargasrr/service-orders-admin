import { HttpErrorResponse } from '@angular/common/http';
import { mapHttpError } from './api-error.util';

describe('mapHttpError', () => {
  it('maps ProblemDetails to UI error with field errors', () => {
    const err = new HttpErrorResponse({
      status: 400,
      statusText: 'Bad Request',
      error: {
        title: 'Validation failed',
        detail: 'One or more validation errors occurred.',
        errors: { name: ['Required'] }
      }
    });

    const ui = mapHttpError(err);
    expect(ui.title).toBe('Validation failed');
    expect(ui.message).toContain('validation');
    expect(ui.fieldErrors?.name).toEqual(['Required']);
  });

  it('maps unknown errors to a safe default message', () => {
    const ui = mapHttpError({});
    expect(ui.title).toBe('Error');
    expect(ui.message.length).toBeGreaterThan(0);
  });
});
