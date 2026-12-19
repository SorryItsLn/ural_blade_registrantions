import { TEAM_FIGHTERS_LIMITS } from '../consts';

export function getFightersCountError(
  nominationType: string,
  fightersCount: number,
): string | null {
  const limits = TEAM_FIGHTERS_LIMITS[nominationType];

  if (!limits || (fightersCount >= limits.min && fightersCount <= limits.max)) {
    return null;
  }

  if (limits.min === limits.max) {
    return `Для формата «${nominationType}» нужно ровно ${limits.min} бойцов.`;
  }

  return `Для формата «${nominationType}» нужно от ${limits.min} до ${limits.max} бойцов.`;
}
