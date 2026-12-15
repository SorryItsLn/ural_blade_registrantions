import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiGateway } from '@ural-sword/core';

import type { Tournament } from '../tournament';
import {
  ListRegistrationTournamentResponse,
  RegisterTeamRequest,
  RegisterTeamResponse,
  RegisterUserRequest,
  RegisterUserResponse,
} from './types';

@Service()
export class RegistrationApiService {
  readonly #apiGateway = inject(ApiGateway);
  readonly #baseUrl = 'registration';

  registerUser(request: RegisterUserRequest): Observable<RegisterUserResponse> {
    return this.#apiGateway.post<RegisterUserResponse>(`${this.#baseUrl}/registration_user`, {
      ...request,
    });
  }

  registerTeam(request: RegisterTeamRequest): Observable<RegisterTeamResponse> {
    return this.#apiGateway.post<RegisterTeamResponse>(`${this.#baseUrl}/registration_team`, {
      ...request,
    });
  }

  listRegistrationTournament(
    key: Tournament['id'],
  ): Observable<ListRegistrationTournamentResponse> {
    return this.#apiGateway.get<ListRegistrationTournamentResponse>(
      `${this.#baseUrl}/list_registration_tournament`,
      { queryParams: { key } },
    );
  }
}
