import { HttpParams } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { Observable, take, tap } from 'rxjs';

import { ApiGateway, LocalStorageService } from '@ural-sword/core';

import { AUTH_ADMIN_EMAIL, AUTH_TOKEN_KEY, AUTH_USERNAME_KEY } from './consts';
import { LoginRequest, LoginResponse } from './types';

@Service()
export class AuthService {
  readonly #apiGateway = inject(ApiGateway);
  readonly #localStorageService = inject(LocalStorageService);
  readonly #baseUrl = 'auth';

  readonly #token = signal<string | null>(this.#localStorageService.get<string>(AUTH_TOKEN_KEY));
  readonly #username = signal<string | null>(
    this.#localStorageService.get<string>(AUTH_USERNAME_KEY),
  );

  readonly token = this.#token.asReadonly();
  readonly isAuth = computed<boolean>(() => !!this.#token());
  readonly isAdmin = computed<boolean>(
    () => this.isAuth() && this.#username()?.toLowerCase() === AUTH_ADMIN_EMAIL,
  );

  login(request: LoginRequest): Observable<LoginResponse> {
    const body = new HttpParams({ fromObject: { ...request, grant_type: 'password' } });

    return this.#apiGateway.post<LoginResponse>(`${this.#baseUrl}/token`, body).pipe(
      tap(({ access_token }) => {
        this.#setToken(access_token);
        this.#setUsername(request.username);
      }),
      take(1),
    );
  }

  logout(): void {
    this.#localStorageService.remove(AUTH_TOKEN_KEY);
    this.#localStorageService.remove(AUTH_USERNAME_KEY);
    this.#token.set(null);
    this.#username.set(null);
  }

  #setToken(token: string): void {
    this.#localStorageService.set(AUTH_TOKEN_KEY, token);
    this.#token.set(token);
  }

  #setUsername(username: string): void {
    this.#localStorageService.set(AUTH_USERNAME_KEY, username.trim());
    this.#username.set(username.trim());
  }
}
