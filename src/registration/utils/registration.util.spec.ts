import type { Tournament } from '@ural-sword/modules';

import { isRegistrationOpen } from './registration.util';

describe('isRegistrationOpen', () => {
  const tournament = {
    date_start_registration: '2026-11-01',
    date_finish_registration: '2026-11-10',
  } as Tournament;

  it('should be open inside registration period', () => {
    expect(isRegistrationOpen(tournament, new Date('2026-11-10T12:00:00'))).toBe(true);
  });

  it('should be closed outside registration period', () => {
    expect(isRegistrationOpen(tournament, new Date('2026-11-11T00:00:01'))).toBe(false);
    expect(isRegistrationOpen(tournament, new Date('2026-10-31T23:59:59'))).toBe(false);
  });
});
