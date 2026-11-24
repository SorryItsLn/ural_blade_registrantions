import { Service, inject } from '@angular/core';
import { patchState, signalStore, type } from '@ngrx/signals';
import { entityConfig, setEntity, withEntities } from '@ngrx/signals/entities';
import { Observable, tap } from 'rxjs';

import { ApiGateway } from '@ural-sword/core';

import {
  CreateNominationRequest,
  CreateNominationResponse,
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
        tap(({ nomination }) => {
          if (nomination) patchState(this, setEntity(nomination, nominationEntityConfig));
        }),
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
