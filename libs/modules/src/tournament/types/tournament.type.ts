import type { ApiStatusResponse } from '../../common';
import type { Nomination } from '../../nomination';
import type { Team } from '../../team';
import type { User } from '../../user';

export type ActualTournaments = 'yes' | 'no';

export type Tournament = {
  id: string;
  name: string;
  city: string;
  date_start: string;
  date_finish: string;
  time_start: string;
  time_finish: string;
  date_start_registration: string;
  date_finish_registration: string;
  contact_administrator: string;
  nominations: Nomination[];
  users: User[];
  teams: Team[];
  avatar_photo: string;
};

export type CreateTournamentRequest = Omit<Tournament, 'id' | 'nominations' | 'users' | 'teams'>;

export type CreateTournamentResponse = ApiStatusResponse & { key: string };

export type UpdateTournamentRequest = CreateTournamentRequest & {
  nominations?: Nomination['id'][];
  users?: User['id'][];
  teams?: Team['id'][];
};

export type UpdateTournamentResponse = ApiStatusResponse;

export type GetTournamentResponse = ApiStatusResponse & { tournament: Tournament | null };

export type GetAllTournamentsQuery = { actual?: ActualTournaments };

export type GetAllTournamentsResponse = ApiStatusResponse & { tournament: Tournament[] };

export type AddTournamentNominationRequest = {
  tournament_id: Tournament['id'];
  nomination_id: Nomination['id'];
};

export type AddTournamentNominationResponse = ApiStatusResponse;

export type UploadTournamentPhotoResponse = ApiStatusResponse;
