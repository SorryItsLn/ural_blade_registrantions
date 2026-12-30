import { Service, inject } from '@angular/core';
import { patchState, signalStore, type } from '@ngrx/signals';
import { entityConfig, setEntities, setEntity, withEntities } from '@ngrx/signals/entities';
import { Observable, map, tap } from 'rxjs';

import { ApiGateway } from '@ural-sword/core';

import {
  AddTournamentNominationRequest,
  AddTournamentNominationResponse,
  CreateTournamentRequest,
  CreateTournamentResponse,
  GetAllTournamentsQuery,
  GetAllTournamentsResponse,
  GetTournamentResponse,
  Tournament,
  UpdateTournamentRequest,
  UpdateTournamentResponse,
  UploadTournamentPhotoResponse,
} from './types';

export const tournamentEntityConfig = entityConfig({
  entity: type<Tournament>(),
  collection: 'tournaments',
  selectId: (item) => item.id,
});

@Service()
export class TournamentApiService extends signalStore(
  { protectedState: false },
  withEntities(tournamentEntityConfig),
) {
  readonly #apiGateway = inject(ApiGateway);
  readonly #baseUrl = 'tournament';

  getByKey(key: Tournament['id']): Observable<GetTournamentResponse> {
    return this.#apiGateway
      .get<GetTournamentResponse>(`${this.#baseUrl}/`, { queryParams: { key } })
      .pipe(
        map(({ status, tournament }) => ({
          status,
          tournament: tournament ? normalizeTournament({ ...tournament, id: key }) : null,
        })),
        tap(({ tournament }) => {
          if (tournament) patchState(this, setEntity(tournament, tournamentEntityConfig));
        }),
      );
  }

  getAll(query: GetAllTournamentsQuery = {}): Observable<GetAllTournamentsResponse> {
    return this.#apiGateway
      .get<GetAllTournamentsResponse>(`${this.#baseUrl}/all`, { queryParams: { ...query } })
      .pipe(
        map(({ status, tournament }) => ({
          status,
          tournament: tournament.map(normalizeTournament),
        })),
        tap(({ tournament }) => patchState(this, setEntities(tournament, tournamentEntityConfig))),
      );
  }

  create(request: CreateTournamentRequest): Observable<CreateTournamentResponse> {
    return this.#apiGateway.post<CreateTournamentResponse>(`${this.#baseUrl}/create`, {
      ...request,
    });
  }

  update(
    key: Tournament['id'],
    request: UpdateTournamentRequest,
  ): Observable<UpdateTournamentResponse> {
    return this.#apiGateway.post<UpdateTournamentResponse>(
      `${this.#baseUrl}/update`,
      { ...request },
      { queryParams: { key } },
    );
  }

  addNomination(
    request: AddTournamentNominationRequest,
  ): Observable<AddTournamentNominationResponse> {
    return this.#apiGateway.post<AddTournamentNominationResponse>(
      `${this.#baseUrl}/add_nomination`,
      { ...request },
    );
  }

  uploadPhoto(key: Tournament['id'], photo: File): Observable<UploadTournamentPhotoResponse> {
    const body = new FormData();
    body.append('avatar_photo', photo);

    return this.#apiGateway.post<UploadTournamentPhotoResponse>(
      `${this.#baseUrl}/upload_photo`,
      body,
      { queryParams: { key } },
    );
  }
}

function normalizeTournament(tournament: Tournament): Tournament {
  return {
    ...tournament,
    nominations: tournament.nominations ?? [],
    users: tournament.users ?? [],
    teams: tournament.teams ?? [],
  };
}
