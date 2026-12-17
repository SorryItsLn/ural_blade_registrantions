import type { Gender } from '@ural-sword/modules';

import type { RegistrationStatus } from '../utils';

export const GENDER_LABELS: Record<Gender, string> = { male: 'Мужской', female: 'Женский' };

export const GENDERS = Object.keys(GENDER_LABELS) as Gender[];

export const GENDER_OPTIONS = GENDERS.map((value) => ({ value, label: GENDER_LABELS[value] }));

export const REGISTRATION_STATUS_LABELS: Record<RegistrationStatus, string> = {
  open: 'Регистрация открыта',
  upcoming: 'Скоро',
  closed: 'Регистрация закрыта',
};

export const REGISTRATION_ERROR_FALLBACK = 'Не удалось отправить заявку. Попробуйте ещё раз.';
