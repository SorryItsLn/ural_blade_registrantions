import { HttpParams, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { CookieService, LocalStorageService } from '@ural-sword/core';

import { UserApiService, UserTournamentApiService } from '../user';
import type { User } from '../user';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { AUTH_TOKEN_KEY } from './consts';

const USER: User = {
  id: '1',
  name: 'Ivan',
  surname: 'Ivanov',
  patronymic: null,
  date_birth: '1990-01-01',
  phone: '+79990000000',
  gender: 'male',
  club: 'Club',
  city: 'City',
  avatar_photo: null,
  username: 'fighter@mail.com',
  marshal: false,
};

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    TestBed.inject(CookieService).remove(AUTH_TOKEN_KEY);
    TestBed.inject(LocalStorageService).remove(AUTH_TOKEN_KEY);
    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should login with form body and attach bearer token afterwards', () => {
    service.login({ username: 'fighter@mail.com', password: 'password1' }).subscribe();

    const loginRequest = httpTesting.expectOne('/api/auth/token');
    expect(loginRequest.request.body).toBeInstanceOf(HttpParams);
    expect((loginRequest.request.body as HttpParams).get('grant_type')).toBe('password');
    loginRequest.flush({ access_token: 'token', token_type: 'bearer' });

    expect(service.isAuth()).toBe(true);

    TestBed.inject(HttpClient).get('/api/user/me').subscribe();
    expect(httpTesting.expectOne('/api/user/me').request.headers.get('Authorization')).toBe(
      'Bearer token',
    );
  });

  it('should not be authorized after logout', () => {
    service.login({ username: 'fighter@mail.com', password: 'password1' }).subscribe();
    httpTesting.expectOne('/api/auth/token').flush({ access_token: 'token', token_type: 'bearer' });

    service.logout();

    expect(service.isAuth()).toBe(false);
  });

  it('should treat a marshal as an administrator', () => {
    login();

    TestBed.inject(UserApiService).getMe().subscribe();
    httpTesting.expectOne('/api/user/me').flush({ ...USER, marshal: true });

    expect(service.isAdmin()).toBe(true);
  });

  it('should not treat a regular user as an administrator', () => {
    login();

    TestBed.inject(UserApiService).getMe().subscribe();
    httpTesting.expectOne('/api/user/me').flush(USER);

    expect(service.isAdmin()).toBe(false);
  });

  it('should clear user tournaments after logout', () => {
    const userTournamentService = TestBed.inject(UserTournamentApiService);

    userTournamentService.getAll().subscribe();
    httpTesting
      .expectOne('/api/user/user_tournaments')
      .flush([{ tournament_id: '1', tournament: 'Ural Sword', nominations: [] }]);
    expect(userTournamentService.userTournamentsEntities().length).toBe(1);

    service.logout();

    expect(userTournamentService.userTournamentsEntities()).toEqual([]);
  });

  function login(): void {
    service.login({ username: 'fighter@mail.com', password: 'password1' }).subscribe();
    httpTesting.expectOne('/api/auth/token').flush({ access_token: 'token', token_type: 'bearer' });
  }
});
