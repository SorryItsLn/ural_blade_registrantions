import type { Gender } from '@ural-sword/modules';

export const GENDER_LABELS: Record<Gender, string> = { male: 'Мужской', female: 'Женский' };

export const GENDERS = Object.keys(GENDER_LABELS) as Gender[];

export const REGISTRATION_ERROR_FALLBACK = 'Не удалось отправить заявку. Попробуйте ещё раз.';
