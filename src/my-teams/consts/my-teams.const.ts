export const MY_TEAMS_ERROR_FALLBACK = 'Не удалось загрузить ваши команды.';
export const MY_TEAMS_CREATE_ERROR_FALLBACK = 'Не удалось создать команду.';

export const TEAM_NOMINATION_TYPES = ['3 на 3', '5 на 5', '12 на 12', '30 на 30'] as const;

export const TEAM_NOMINATION_OPTIONS = TEAM_NOMINATION_TYPES.map((value) => ({
  value,
  label: value,
}));
export const TEAM_CAPTAIN_ERROR = 'В команде может быть только один капитан.';
export const TEAM_UPDATE_ERROR_FALLBACK = 'Не удалось сохранить команду.';
export const TEAM_FIGHTERS_COUNTS: Record<string, number> = {
  '3 на 3': 3,
  '5 на 5': 5,
  '12 на 12': 12,
  '30 на 30': 30,
};
