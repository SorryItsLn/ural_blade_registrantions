import { Service, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { ApiGateway } from '@ural-sword/core';

import type {
  CreateTeamGroupsQuery,
  CreateTeamGroupsResponse,
  DownloadTeamGroupsQuery,
  TeamGroup,
} from './types';

type UnknownRecord = Record<string, unknown>;

const GROUPS_KEYS = ['groups', 'team_groups', 'teams_groups', 'subgroups'];
const WRAPPER_KEYS = ['result', 'data', 'payload'];
const FILE_PATH_KEYS = ['file_path', 'filePath', 'file_url', 'path', 'file'];
const GROUP_TEAM_KEYS = [
  'teams',
  'team',
  'team_list',
  'team_names',
  'teamNames',
  'names',
  'members',
  'items',
  'commands',
];
const GROUP_TITLE_KEYS = [
  'group',
  'group_name',
  'group_title',
  'group_number',
  'number',
  'name',
  'title',
  'index',
];
const TEAM_NAMES_KEYS = ['name', 'team_name', 'teamName', 'title'];
const GROUP_FIELD_KEYS = ['group', 'group_number', 'group_name', 'group_title', 'group_id'];

@Service()
export class TeamGroupApiService {
  readonly #apiGateway = inject(ApiGateway);
  readonly #baseUrl = 'docs';

  createGroups(query: CreateTeamGroupsQuery): Observable<CreateTeamGroupsResponse> {
    return this.#apiGateway
      .get<unknown>(`${this.#baseUrl}/create_team_groups`, { queryParams: { ...query } })
      .pipe(map(normalizeTeamGroupsResponse));
  }

  downloadGroups(query: DownloadTeamGroupsQuery): Observable<Blob> {
    return this.#apiGateway.getBlob(`${this.#baseUrl}/download_team_groups`, {
      queryParams: { ...query },
    });
  }
}

function normalizeTeamGroupsResponse(raw: unknown): CreateTeamGroupsResponse {
  if (Array.isArray(raw)) {
    return { status: 'ok', groups: normalizeGroups(raw), file_path: '' };
  }

  const root = unwrapResponse(raw);
  const filePath = findString(root, FILE_PATH_KEYS) ?? '';
  const groupsSource = findGroupsSource(root) ?? findWrappedGroupsSource(raw);

  return {
    status: 'ok',
    groups: groupsSource !== undefined ? normalizeGroups(groupsSource) : groupTeamsByField(root),
    file_path: filePath,
  };
}

function unwrapResponse(raw: unknown): UnknownRecord {
  if (!isRecord(raw)) {
    return {};
  }

  if (hasAnyKey(raw, [...GROUPS_KEYS, ...FILE_PATH_KEYS])) {
    return raw;
  }

  for (const key of WRAPPER_KEYS) {
    const nested = raw[key];

    if (isRecord(nested)) {
      return nested;
    }
  }

  return raw;
}

function findGroupsSource(root: UnknownRecord): unknown {
  for (const key of GROUPS_KEYS) {
    if (key in root) {
      return root[key];
    }
  }

  return undefined;
}

function findWrappedGroupsSource(raw: unknown): unknown {
  if (!isRecord(raw)) {
    return undefined;
  }

  for (const key of WRAPPER_KEYS) {
    const nested = raw[key];

    if (Array.isArray(nested)) {
      return nested;
    }

    if (isRecord(nested)) {
      const groups = findGroupsSource(nested);

      if (groups !== undefined) {
        return groups;
      }

      if (hasAnyKey(nested, GROUP_TEAM_KEYS)) {
        return nested;
      }
    }
  }

  return undefined;
}

function normalizeGroups(source: unknown): TeamGroup[] {
  if (Array.isArray(source)) {
    if (source.every((item) => Array.isArray(item))) {
      return source.map((items, index) => ({
        title: `Группа ${index + 1}`,
        teams: readTeamNames(items),
      }));
    }

    if (source.some((item) => isRecord(item) && hasAnyKey(item, GROUP_TEAM_KEYS))) {
      return source.map(toGroup);
    }

    return groupTeamsByField(source);
  }

  if (isRecord(source)) {
    if (hasAnyKey(source, GROUP_TEAM_KEYS)) {
      return [toGroup(source, 0)];
    }

    return Object.entries(source).map(([key, value], index) => ({
      title: titleFromKey(key, index),
      teams: readGroupTeams(value),
    }));
  }

  return [];
}

function toGroup(item: unknown, index: number): TeamGroup {
  if (Array.isArray(item)) {
    return { title: `Группа ${index + 1}`, teams: readTeamNames(item) };
  }

  if (isRecord(item)) {
    const teams = findArray(item, GROUP_TEAM_KEYS);

    return {
      title: formatGroupTitle(findScalar(item, GROUP_TITLE_KEYS), index),
      teams: teams ? readTeamNames(teams) : readGroupTeams(item),
    };
  }

  return { title: `Группа ${index + 1}`, teams: readTeamNames([item]) };
}

function groupTeamsByField(root: UnknownRecord | unknown[]): TeamGroup[] {
  if (isRecord(root)) {
    const teams = findArray(root, ['teams', 'team_list', 'items']);

    if (!teams) {
      return [];
    }

    return groupTeamsByField(teams);
  }

  const groups = new Map<string, string[]>();

  for (const item of root) {
    if (!isRecord(item)) {
      continue;
    }

    const value = findScalar(item, GROUP_FIELD_KEYS);

    if (value === undefined) {
      continue;
    }

    const title = formatGroupTitle(value, groups.size);
    const names = groups.get(title) ?? [];
    const name = readTeamName(item);

    if (name) {
      names.push(name);
    }

    groups.set(title, names);
  }

  return [...groups].map(([title, teams]) => ({ title, teams }));
}

function readGroupTeams(value: unknown): string[] {
  if (Array.isArray(value)) {
    return readTeamNames(value);
  }

  if (isRecord(value)) {
    const teams = findArray(value, GROUP_TEAM_KEYS);

    return teams ? readTeamNames(teams) : readTeamNames([value]);
  }

  return [];
}

function readTeamNames(items: unknown[]): string[] {
  return items.map(readTeamName).filter(Boolean);
}

function readTeamName(item: unknown): string {
  if (typeof item === 'string') {
    return item;
  }

  if (!isRecord(item)) {
    return '';
  }

  const name = findString(item, TEAM_NAMES_KEYS);

  if (name) {
    return name;
  }

  for (const key of ['team', 'command']) {
    const nested = readTeamName(item[key]);

    if (nested) {
      return nested;
    }
  }

  return findString(item, ['id', 'team_id']) ?? '';
}

function titleFromKey(key: string, index: number): string {
  const match = /^(?:group[\s_-]*)?(\d+)$/i.exec(key);

  return match ? `Группа ${match[1]}` : formatGroupTitle(key, index);
}

function formatGroupTitle(value: unknown, index: number): string {
  const text = value === undefined || value === null ? '' : String(value).trim();

  if (!text) {
    return `Группа ${index + 1}`;
  }

  return /^\d+$/.test(text) ? `Группа ${text}` : text;
}

function findString(record: UnknownRecord, keys: string[]): string | undefined {
  const value = findScalar(record, keys);

  return typeof value === 'string' && value ? value : undefined;
}

function findScalar(record: UnknownRecord, keys: string[]): unknown {
  for (const key of keys) {
    const value = record[key];

    if (typeof value === 'string' || typeof value === 'number') {
      return value;
    }
  }

  return undefined;
}

function findArray(record: UnknownRecord, keys: string[]): unknown[] | undefined {
  for (const key of keys) {
    const value = record[key];

    if (Array.isArray(value)) {
      return value;
    }
  }

  return undefined;
}

function hasAnyKey(record: UnknownRecord, keys: string[]): boolean {
  return keys.some((key) => key in record);
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
