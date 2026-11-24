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
