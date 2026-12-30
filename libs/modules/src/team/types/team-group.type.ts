import type { Nomination } from '../../nomination';
import type { Tournament } from '../../tournament';

export type TeamGroup = { title: string; teams: string[] };

export type CreateTeamGroupsQuery = {
  tournament_id: Tournament['id'];
  nomination: Nomination['id'];
  n_groups: number;
  seed: number;
};

export type CreateTeamGroupsResponse = { status: 'ok'; groups: TeamGroup[]; file_path: string };

export type DownloadTeamGroupsQuery = { file_path: string };
