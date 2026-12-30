import type {
  ListRegistrationTournamentResponse,
  Team,
  Tournament,
  User,
  UserTournament,
  UserTournamentNomination,
} from '@ural-sword/modules';

export type MyTournamentCounts = { users: number; teams: number };

export type MyTournamentsData = {
  tournaments: UserTournament[];
  details: Record<string, Tournament>;
  counts: Record<string, MyTournamentCounts>;
};

export function buildMyTournamentsData(
  tournaments: Tournament[],
  registrations: (ListRegistrationTournamentResponse | null)[],
  user: User,
  teams: Team[],
): MyTournamentsData {
  const uniqueTournaments = [
    ...new Map(tournaments.map((tournament) => [tournament.id, tournament])).values(),
  ];
  const details = Object.fromEntries(
    uniqueTournaments.map((tournament) => [tournament.id, tournament]),
  );
  const ownTeamIds = new Set(
    teams.filter((team) => team.creator === user.id).map((team) => team.id),
  );
  const registrationsById = new Map<string, ListRegistrationTournamentResponse>();

  for (const registration of registrations) {
    if (registration) {
      registrationsById.set(registration.tournament_id, registration);
    }
  }

  const counts: Record<string, MyTournamentCounts> = {};

  for (const registration of registrationsById.values()) {
    counts[registration.tournament_id] = {
      users: new Set(
        registration.nomination_single.flatMap((nomination) =>
          nomination.users.map((entry) => entry.user_id),
        ),
      ).size,
      teams: new Set(
        registration.nomination_mass.flatMap((nomination) =>
          nomination.teams.map((entry) => entry.team_id),
        ),
      ).size,
    };
  }

  const result: UserTournament[] = [];

  for (const tournament of uniqueTournaments) {
    const registration = registrationsById.get(tournament.id);

    if (!registration) {
      continue;
    }

    const nominations = new Map<string, UserTournamentNomination>();

    for (const nomination of registration.nomination_single) {
      if (nomination.users.some((entry) => entry.user_id === user.id)) {
        nominations.set(nomination.nomination_id, {
          nomination_id: nomination.nomination_id,
          name: nomination.name,
        });
      }
    }

    for (const nomination of registration.nomination_mass) {
      if (nomination.teams.some((entry) => ownTeamIds.has(entry.team_id))) {
        nominations.set(nomination.nomination_id, {
          nomination_id: nomination.nomination_id,
          name: nomination.name,
        });
      }
    }

    if (!nominations.size) {
      continue;
    }

    result.push({
      tournament_id: tournament.id,
      tournament: tournament.name,
      nominations: [...nominations.values()],
    });
  }

  return { tournaments: result, details, counts };
}
