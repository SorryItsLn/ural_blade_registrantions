import { Service, inject } from '@angular/core';
import { patchState, signalStore, type } from '@ngrx/signals';
import { entityConfig, setEntities, setEntity, withEntities } from '@ngrx/signals/entities';
import { Observable, map, tap } from 'rxjs';

import { ApiGateway } from '@ural-sword/core';

import {
  CreateNominationRequest,
  CreateNominationResponse,
  GetAllNominationsResponse,
  GetNominationResponse,
  Nomination,
  UpdateNominationRequest,
  UpdateNominationResponse,
} from './types';

export const nominationEntityConfig = entityConfig({
  entity: type<Nomination>(),
  collection: 'nominations',
  selectId: (item) => item.id,
});

@Service()
export class NominationApiService extends signalStore(
  { protectedState: false },
  withEntities(nominationEntityConfig),
) {
  readonly #apiGateway = inject(ApiGateway);
  readonly #baseUrl = 'nomination';

  getByKey(key: Nomination['id']): Observable<GetNominationResponse> {
    return this.#apiGateway
      .get<GetNominationResponse>(`${this.#baseUrl}/`, { queryParams: { key } })
      .pipe(
        map(({ status, nomination }) => ({
          status,
          nomination: nomination ? normalizeNomination(nomination) : null,
        })),
        tap(({ nomination }) => {
          if (nomination) patchState(this, setEntity(nomination, nominationEntityConfig));
        }),
      );
  }

  getAll(): Observable<GetAllNominationsResponse> {
    return this.#apiGateway.get<GetAllNominationsResponse>(`${this.#baseUrl}/get_all`).pipe(
      map(({ status, nominations }) => ({
        status,
        nominations: nominations.map(normalizeNomination),
      })),
      tap(({ nominations }) => patchState(this, setEntities(nominations, nominationEntityConfig))),
    );
  }

  create(request: CreateNominationRequest): Observable<CreateNominationResponse> {
    return this.#apiGateway.post<CreateNominationResponse>(`${this.#baseUrl}/create`, {
      ...request,
    });
  }

  update(
    key: Nomination['id'],
    request: UpdateNominationRequest,
  ): Observable<UpdateNominationResponse> {
    return this.#apiGateway.post<UpdateNominationResponse>(
      `${this.#baseUrl}/update`,
      { ...request },
      { queryParams: { key } },
    );
  }
}

function normalizeNomination(nomination: Nomination): Nomination {
  return { ...nomination, prefix: nomination.prefix ?? null, mass: nomination.mass ?? null };
}
