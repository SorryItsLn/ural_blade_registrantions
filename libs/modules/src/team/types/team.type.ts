import type { ApiStatusResponse, Gender } from '../../common';
import type { NominationType } from '../../nomination';

export type Fighter = {
  full_name: string;
  city: string;
  club: string;
  number: string;
  birth_date: string;
  is_captain: boolean;
};

export type Support = { full_name: string; city: string; birth_date: string; job_title: string };

export type Team = {
  id: string;
  creator: string;
  name: string;
  gender: Gender;
  city: string;
  club: string;
  nomination_type: NominationType;
  avatar_photo: string | null;
  fighters: Fighter[];
  supports: Support[];
};

export type CreateTeamRequest = Omit<Team, 'id' | 'creator' | 'avatar_photo'>;

export type CreateTeamResponse = ApiStatusResponse;

export type UpdateTeamRequest = CreateTeamRequest;

export type UpdateTeamResponse = ApiStatusResponse;

export type GetTeamResponse = ApiStatusResponse & { team: Team | null };

export type GetAllTeamsResponse = ApiStatusResponse & { teams: Team[] };

export type UploadTeamPhotoResponse = ApiStatusResponse;
