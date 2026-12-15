import { TEAM_FIGHTERS_COUNTS } from '../consts';

export function getFightersCountError(
  nominationType: string,
  fightersCount: number,
): string | null {
  const required = TEAM_FIGHTERS_COUNTS[nominationType];

  if (!required || fightersCount === required) {
    return null;
  }

  return `Для формата «${nominationType}» нужно ровно ${required} бойцов.`;
}
