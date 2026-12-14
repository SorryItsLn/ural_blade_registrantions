import { Service, inject } from '@angular/core';
import { patchState, signalStore, withState } from '@ngrx/signals';
import { Observable, take, tap } from 'rxjs';

import { ApiGateway } from '@ural-sword/core';

import {
  CreateUserRequest,
  CreateUserResponse,
  GetUserMeResponse,
  GetUserResponse,
  UpdateUserRequest,
  UpdateUserResponse,
  UploadUserPhotoResponse,
  User,
} from './types';

type UserState = { userMe: User | null };

@Service()
export class UserApiService extends signalStore(
  { protectedState: false },
  withState<UserState>({ userMe: null }),
) {
  readonly #apiGateway = inject(ApiGateway);
  readonly #baseUrl = 'user';

  getByKey(key: User['id']): Observable<GetUserResponse> {
    return this.#apiGateway.get<GetUserResponse>(`${this.#baseUrl}/`, { queryParams: { key } });
  }

  getMe(): Observable<GetUserMeResponse> {
    return this.#apiGateway.get<GetUserMeResponse>(`${this.#baseUrl}/me`).pipe(
      tap((userMe) => patchState(this, { userMe })),
      take(1),
    );
  }

  clearMe(): void {
    patchState(this, { userMe: null });
  }

  create(request: CreateUserRequest): Observable<CreateUserResponse> {
    return this.#apiGateway.post<CreateUserResponse>(`${this.#baseUrl}/create`, { ...request });
  }

  updateMe(request: UpdateUserRequest): Observable<UpdateUserResponse> {
    return this.#apiGateway.post<UpdateUserResponse>(`${this.#baseUrl}/update_me`, { ...request });
  }

  uploadPhoto(photo: File): Observable<UploadUserPhotoResponse> {
    const body = new FormData();
    body.append('avatar_photo', photo);

    return this.#apiGateway.post<UploadUserPhotoResponse>(`${this.#baseUrl}/upload_photo`, body);
  }
}
