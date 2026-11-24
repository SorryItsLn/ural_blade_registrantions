import { HttpParams } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { Observable, take, tap } from 'rxjs';

import { ApiGateway, LocalStorageService } from '@ural-sword/core';

import { AUTH_TOKEN_KEY } from './consts';
import { LoginRequest, LoginResponse } from './types';

@Service()
export class AuthService {
  readonly #apiGateway = inject(ApiGateway);
  readonly #localStorageService = inject(LocalStorageService);
  readonly #baseUrl = 'auth';

  readonly #token = signal<string | null>(this.#localStorageService.get<string>(AUTH_TOKEN_KEY));

  readonly token = this.#token.asReadonly();
  readonly isAuth = computed<boolean>(() => !!this.#token());

  login(request: LoginRequest): Observable<LoginResponse> {
    const body = new HttpParams({ fromObject: { ...request, grant_type: 'password' } });

    return this.#apiGateway.post<LoginResponse>(`${this.#baseUrl}/token`, body).pipe(
      take(1),
      tap(({ access_token }) => this.#setToken(access_token)),
    );
  }

  logout(): void {
    this.#localStorageService.remove(AUTH_TOKEN_KEY);
    this.#token.set(null);
  }

  #setToken(token: string): void {
    this.#localStorageService.set(AUTH_TOKEN_KEY, token);
    this.#token.set(token);
    console.log('Token set:', token);
  }
}
