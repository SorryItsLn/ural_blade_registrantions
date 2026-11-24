import { HttpErrorResponse } from '@angular/common/http';

import { isString } from '@ural-sword/core';

import type { ValidationErrorItem } from './types';

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof HttpErrorResponse)) {
    return fallback;
  }

  const body: unknown = error.error;

  if (body && typeof body === 'object') {
    const { detail } = body as { detail?: unknown };

    if (isString(detail) && detail) return detail;
    if (Array.isArray(detail) && detail.length) {
      return (detail as ValidationErrorItem[]).map(({ msg }) => msg).join('; ');
    }
  }

  return fallback;
}
