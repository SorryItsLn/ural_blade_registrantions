import type { Team, Tournament, User } from '@ural-sword/modules';

import { buildMyTournamentsData } from './my-tournaments.util';

const USER = { id: 'user-1' } as User;
const TOURNAMENTS = [
  { id: 'tournament-1', name: 'Tournament One' } as Tournament,
  { id: 'tournament-2', name: 'Tournament Two' } as Tournament,
];
const TEAMS = [
  { id: 'team-1', creator: 'user-1' } as Team,
  { id: 'team-2', creator: 'user-2' } as Team,
];

describe('buildMyTournamentsData', () => {
  it('should include individual and team registrations with participant counts', () => {
    const data = buildMyTournamentsData(
      TOURNAMENTS,
      [
        {
          tournament_id: 'tournament-1',
          tournament_name: 'Tournament One',
          nomination_single: [
            {
              nomination_id: 'single-1',
              name: 'Щит и меч',
              users: [
                { user_id: 'user-1', user_name: 'User One' },
                { user_id: 'user-2', user_name: 'User Two' },
              ],
            },
            {
              nomination_id: 'single-2',
              name: 'Баклер',
              users: [{ user_id: 'user-2', user_name: 'User Two' }],
            },
          ],
          nomination_mass: [
            {
              nomination_id: 'mass-1',
              name: '3 на 3',
              teams: [
                { team_id: 'team-1', team_name: 'Team One' },
                { team_id: 'team-2', team_name: 'Team Two' },
              ],
            },
            {
              nomination_id: 'mass-2',
              name: '5 на 5',
              teams: [{ team_id: 'team-2', team_name: 'Team Two' }],
            },
          ],
        },
        {
          tournament_id: 'tournament-2',
          tournament_name: 'Tournament Two',
          nomination_single: [],
          nomination_mass: [
            {
              nomination_id: 'mass-3',
              name: '3 на 3',
              teams: [{ team_id: 'team-1', team_name: 'Team One' }],
            },
          ],
        },
      ],
      USER,
      TEAMS,
    );

    expect(data.tournaments).toEqual([
      {
        tournament_id: 'tournament-1',
        tournament: 'Tournament One',
        nominations: [
          { nomination_id: 'single-1', name: 'Щит и меч' },
          { nomination_id: 'mass-1', name: '3 на 3' },
        ],
      },
      {
        tournament_id: 'tournament-2',
        tournament: 'Tournament Two',
        nominations: [{ nomination_id: 'mass-3', name: '3 на 3' }],
      },
    ]);
    expect(data.counts).toEqual({
      'tournament-1': { users: 2, teams: 2 },
      'tournament-2': { users: 0, teams: 1 },
    });
  });

  it('should ignore tournaments without the user registrations and null responses', () => {
    const data = buildMyTournamentsData(
      TOURNAMENTS,
      [
        null,
        {
          tournament_id: 'tournament-1',
          tournament_name: 'Tournament One',
          nomination_single: [
            {
              nomination_id: 'single-1',
              name: 'Щит и меч',
              users: [{ user_id: 'user-2', user_name: 'User Two' }],
            },
          ],
          nomination_mass: [],
        },
      ],
      USER,
      TEAMS,
    );

    expect(data.tournaments).toEqual([]);
  });
});
