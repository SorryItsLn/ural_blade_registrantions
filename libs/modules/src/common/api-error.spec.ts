import { HttpErrorResponse } from '@angular/common/http';

import { getApiErrorMessage } from './api-error';

describe('getApiErrorMessage', () => {
  it('should translate known API errors', () => {
    const error = new HttpErrorResponse({ status: 401, error: { detail: 'Invalid credentials' } });

    expect(getApiErrorMessage(error, 'fallback')).toBe('Неверный email или пароль.');
  });

  it('should return an unknown server detail as is', () => {
    const error = new HttpErrorResponse({ status: 400, error: { detail: 'Nomination is full' } });

    expect(getApiErrorMessage(error, 'fallback')).toBe('Nomination is full');
  });

  it('should join validation details', () => {
    const error = new HttpErrorResponse({
      status: 422,
      error: {
        detail: [
          { loc: ['body', 'name'], msg: 'Field required', type: 'missing' },
          { loc: ['body', 'city'], msg: 'Field required', type: 'missing' },
        ],
      },
    });

    expect(getApiErrorMessage(error, 'fallback')).toBe('Field required; Field required');
  });

  it('should return fallback for non-HTTP errors', () => {
    expect(getApiErrorMessage(new Error('boom'), 'fallback')).toBe('fallback');
  });
});
