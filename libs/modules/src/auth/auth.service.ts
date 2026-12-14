import { HttpParams } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { Observable, of, take, tap } from 'rxjs';

import { ApiGateway, CookieService, LocalStorageService } from '@ural-sword/core';

import { UserApiService } from '../user';
import type { User } from '../user/types';
import { AUTH_ADMIN_EMAIL, AUTH_TOKEN_COOKIE_MAX_AGE, AUTH_TOKEN_KEY } from './consts';
import { LoginRequest, LoginResponse } from './types';

@Service()
export class AuthService {
  readonly #apiGateway = inject(ApiGateway);
  readonly #cookieService = inject(CookieService);
  readonly #localStorageService = inject(LocalStorageService);
  readonly #userService = inject(UserApiService);
  readonly #baseUrl = 'auth';

  readonly #token = signal<string | null>(this.#cookieService.get(AUTH_TOKEN_KEY));

  readonly token = this.#token.asReadonly();
  readonly isAuth = computed<boolean>(() => !!this.#token());
  readonly isAdmin = computed<boolean>(
    () => this.isAuth() && this.#userService.userMe()?.username.toLowerCase() === AUTH_ADMIN_EMAIL,
  );

  constructor() {
    const legacyToken = this.#localStorageService.get<string>(AUTH_TOKEN_KEY);

    if (legacyToken) {
      if (!this.#token()) {
        this.#setToken(legacyToken);
      }

      this.#localStorageService.remove(AUTH_TOKEN_KEY);
    }
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    const body = new HttpParams({ fromObject: { ...request, grant_type: 'password' } });

    return this.#apiGateway.post<LoginResponse>(`${this.#baseUrl}/token`, body).pipe(
      tap(({ access_token }) => {
        this.#userService.clearMe();
        this.#setToken(access_token);
      }),
      take(1),
    );
  }

  loadUser(): Observable<User> {
    const user = this.#userService.userMe();
    return user ? of(user) : this.#userService.getMe();
  }

  logout(): void {
    this.#cookieService.remove(AUTH_TOKEN_KEY);
    this.#localStorageService.remove(AUTH_TOKEN_KEY);
    this.#token.set(null);
    this.#userService.clearMe();
  }

  #setToken(token: string): void {
    this.#cookieService.set(AUTH_TOKEN_KEY, token, {
      path: '/',
      sameSite: 'lax',
      expires: AUTH_TOKEN_COOKIE_MAX_AGE,
    });
    this.#token.set(token);
  }
}
