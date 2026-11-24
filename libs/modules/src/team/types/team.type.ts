import type { ApiStatusResponse, Gender } from '../../common';

export type Team = {
  id: string;
  name: string;
  nominations_name: string;
  gender: Gender;
  nomination_type: string;
};

export type CreateTeamRequest = Omit<Team, 'id'>;

export type CreateTeamResponse = ApiStatusResponse;

export type UpdateTeamRequest = CreateTeamRequest;

export type UpdateTeamResponse = ApiStatusResponse;

export type GetTeamResponse = ApiStatusResponse & { team: Team | null };

export type GetAllTeamsResponse = ApiStatusResponse & { teams: Team[] };

export type UploadTeamPhotoResponse = ApiStatusResponse;
