import type { ApiStatusResponse } from '../../common';
import type { Nomination } from '../../nomination';
import type { Team } from '../../team';
import type { Tournament } from '../../tournament';
import type { User } from '../../user';

export type RegisterUserRequest = {
  tournament_id: Tournament['id'];
  nomination_id: Nomination['id'];
  user_id: User['id'];
  mass?: boolean | null;
};

export type RegisterUserResponse = ApiStatusResponse;

export type RegisterTeamRequest = {
  team_id: Team['id'];
  tournament_id: Tournament['id'];
  nomination_id: Nomination['id'];
};

export type RegisterTeamResponse = ApiStatusResponse;

export type RegistrationUser = { user_id: User['id']; user_name: string };

export type RegistrationTeam = { team_id: Team['id']; team_name: string };

export type SingleNominationRegistration = {
  nomination_id: Nomination['id'];
  name: string;
  users: RegistrationUser[];
};

export type MassNominationRegistration = {
  nomination_id: Nomination['id'];
  name: string;
  teams: RegistrationTeam[];
};

export type ListRegistrationTournamentResponse = {
  tournament_id: Tournament['id'];
  tournament_name: string;
  nomination_single: SingleNominationRegistration[];
  nomination_mass: MassNominationRegistration[];
};
