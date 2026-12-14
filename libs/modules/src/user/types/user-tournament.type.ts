export type UserTournamentNomination = { nomination_id: string; name: string };

export type UserTournament = {
  tournament_id: string;
  tournament: string;
  nominations: UserTournamentNomination[];
};

export type GetUserTournamentsResponse = UserTournament[];
