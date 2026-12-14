import { HttpParams, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { CookieService, LocalStorageService } from '@ural-sword/core';

import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { AUTH_TOKEN_KEY } from './consts';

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
});
