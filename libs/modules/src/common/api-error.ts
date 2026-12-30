import { HttpErrorResponse } from '@angular/common/http';

import { isString } from '@ural-sword/core';

import type { ValidationErrorItem } from './types';

const API_ERROR_MESSAGES: Record<string, string> = {
  'Invalid credentials': 'Неверный email или пароль.',
  'Incorrect username or password': 'Неверный email или пароль.',
  'Username already taken': 'Этот email уже зарегистрирован.',
  'Access denied': 'Недостаточно прав.',
  'Not authenticated': 'Нужно войти в аккаунт.',
  'Could not validate credentials': 'Сессия истекла. Войдите снова.',
  'Internal Server Error': 'Ошибка сервера. Попробуйте ещё раз.',
};

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof HttpErrorResponse)) {
    return fallback;
  }

  const body: unknown = error.error;

  if (body && typeof body === 'object') {
    const { detail } = body as { detail?: unknown };

    if (isString(detail) && detail) return API_ERROR_MESSAGES[detail] ?? detail;
    if (Array.isArray(detail) && detail.length) {
      return (detail as ValidationErrorItem[]).map(({ msg }) => msg).join('; ');
    }
  }

  return fallback;
}
