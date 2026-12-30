import { Service, inject } from '@angular/core';
import { patchState, signalStore, type } from '@ngrx/signals';
import { entityConfig, removeAllEntities, setEntities, withEntities } from '@ngrx/signals/entities';
import { Observable, tap } from 'rxjs';

import { ApiGateway } from '@ural-sword/core';

import { GetUserTournamentsResponse, UserTournament } from './types';

export const userTournamentEntityConfig = entityConfig({
  entity: type<UserTournament>(),
  collection: 'userTournaments',
  selectId: (item) => item.tournament_id,
});

@Service()
export class UserTournamentApiService extends signalStore(
  { protectedState: false },
  withEntities(userTournamentEntityConfig),
) {
  readonly #apiGateway = inject(ApiGateway);
  readonly #baseUrl = 'user';

  getAll(): Observable<GetUserTournamentsResponse> {
    return this.#apiGateway
      .get<GetUserTournamentsResponse>(`${this.#baseUrl}/user_tournaments`)
      .pipe(
        tap((tournaments) =>
          patchState(this, setEntities(tournaments, userTournamentEntityConfig)),
        ),
      );
  }

  clear(): void {
    patchState(this, removeAllEntities(userTournamentEntityConfig));
  }
}
