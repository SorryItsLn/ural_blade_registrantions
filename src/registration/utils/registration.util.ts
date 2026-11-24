import type { Tournament } from '@ural-sword/modules';

export type RegistrationStatus = 'open' | 'upcoming' | 'closed';

export function getRegistrationStatus(
  tournament: Tournament,
  now: Date = new Date(),
): RegistrationStatus {
  const start = new Date(`${tournament.date_start_registration}T00:00:00`);
  const finish = new Date(`${tournament.date_finish_registration}T23:59:59`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(finish.getTime())) {
    return 'closed';
  }

  if (now < start) return 'upcoming';
  if (now > finish) return 'closed';

  return 'open';
}

export function isRegistrationOpen(tournament: Tournament, now: Date = new Date()): boolean {
  return getRegistrationStatus(tournament, now) === 'open';
}
