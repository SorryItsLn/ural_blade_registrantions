export type Gender = 'male' | 'female';

export type ApiStatusResponse = { status: 'ok' };

export type ValidationErrorItem = { loc: (string | number)[]; msg: string; type: string };

export type ApiValidationErrorResponse = { detail: string | ValidationErrorItem[] };
