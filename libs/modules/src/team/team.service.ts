import { Service, inject } from '@angular/core';
import { patchState, signalStore, type } from '@ngrx/signals';
import { entityConfig, setEntities, setEntity, withEntities } from '@ngrx/signals/entities';
import { Observable, map, of, switchMap, tap } from 'rxjs';

import { ApiGateway } from '@ural-sword/core';

import {
  CreateTeamRequest,
  CreateTeamResponse,
  GetAllTeamsResponse,
  GetTeamResponse,
  Team,
  UpdateTeamRequest,
  UpdateTeamResponse,
  UploadTeamPhotoResponse,
} from './types';

export const teamEntityConfig = entityConfig({
  entity: type<Team>(),
  collection: 'teams',
  selectId: (item) => item.id,
});

@Service()
export class TeamApiService extends signalStore(
  { protectedState: false },
  withEntities(teamEntityConfig),
) {
  readonly #apiGateway = inject(ApiGateway);
  readonly #baseUrl = 'team';

  getByKey(key: Team['id']): Observable<GetTeamResponse> {
    return this.#apiGateway
      .get<GetTeamResponse>(`${this.#baseUrl}/`, { queryParams: { key } })
      .pipe(
        tap(({ team }) => {
          if (team) patchState(this, setEntity(team, teamEntityConfig));
        }),
      );
  }

  getAll(): Observable<GetAllTeamsResponse> {
    return this.#apiGateway
      .get<GetAllTeamsResponse>(`${this.#baseUrl}/all`)
      .pipe(tap(({ teams }) => patchState(this, setEntities(teams, teamEntityConfig))));
  }

  create(request: CreateTeamRequest): Observable<CreateTeamResponse> {
    return this.#apiGateway.post<CreateTeamResponse>(`${this.#baseUrl}/create`, { ...request });
  }

  createWithPhoto(
    request: CreateTeamRequest,
    photo: File,
  ): Observable<UploadTeamPhotoResponse | null> {
    return this.getAll().pipe(
      map(({ teams }) => new Set(teams.map((team) => team.id))),
      switchMap((existingIds) =>
        this.create(request).pipe(
          switchMap(() =>
            this.getAll().pipe(
              map(({ teams }) => teams.find((team) => !existingIds.has(team.id))),
              switchMap((team) => (team ? this.uploadPhoto(team.id, photo) : of(null))),
            ),
          ),
        ),
      ),
    );
  }

  update(key: Team['id'], request: UpdateTeamRequest): Observable<UpdateTeamResponse> {
    return this.#apiGateway.post<UpdateTeamResponse>(
      `${this.#baseUrl}/update`,
      { ...request },
      { queryParams: { key } },
    );
  }

  uploadPhoto(key: Team['id'], photo: File): Observable<UploadTeamPhotoResponse> {
    const body = new FormData();
    body.append('avatar_photo', photo);

    return this.#apiGateway.post<UploadTeamPhotoResponse>(`${this.#baseUrl}/upload_photo`, body, {
      queryParams: { key },
    });
  }
}
