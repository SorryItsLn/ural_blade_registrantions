import type { Tournament } from '@ural-sword/modules';

export function isRegistrationOpen(tournament: Tournament, now: Date = new Date()): boolean {
  const start = new Date(`${tournament.date_start_registration}T00:00:00`);
  const finish = new Date(`${tournament.date_finish_registration}T23:59:59`);

  return start <= now && now <= finish;
}
