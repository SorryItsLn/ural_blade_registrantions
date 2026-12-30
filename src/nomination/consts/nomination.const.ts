import type { NominationName, PrefixNomination } from '@ural-sword/modules';

export const NOMINATION_LOAD_ERROR_FALLBACK = 'Не удалось загрузить номинации.';

export const NOMINATION_CREATE_ERROR_FALLBACK = 'Не удалось создать номинацию. Попробуйте ещё раз.';

export const NOMINATION_NAMES: readonly NominationName[] = [
  '3 на 3',
  '5 на 5',
  '12 на 12',
  '30 на 30',
  'Алебарда',
  'Щит и меч',
  'Баклер',
  'Полуторный меч',
];

export const NOMINATION_NAME_OPTIONS = NOMINATION_NAMES.map((value) => ({ value, label: value }));

export const NOMINATION_PREFIXES: readonly PrefixNomination[] = ['Школьники', 'Юниоры', 'Смена'];

export const NOMINATION_PREFIX_OPTIONS = NOMINATION_PREFIXES.map((value) => ({
  value,
  label: value,
}));

export const NOMINATION_PREFIX_PLACEHOLDER = 'Без префикса';
