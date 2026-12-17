import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { email, form, maxLength, minLength, required } from '@angular/forms/signals';
import { finalize, switchMap, take } from 'rxjs';

import {
  AuthService,
  Gender,
  UpdateUserRequest,
  User,
  UserApiService,
  getApiErrorMessage,
} from '@ural-sword/modules';
import {
  UiAvatarComponent,
  UiButtonComponent,
  UiInputComponent,
  UiLoaderComponent,
  UiRadioGroupComponent,
} from '@ural-sword/shared-ui';

import { buildAvatarUrl } from '../app/media-url';
import { GENDER_OPTIONS } from '../registration/consts';
import {
  PROFILE_LOAD_ERROR_FALLBACK,
  PROFILE_PHOTO_ERROR_FALLBACK,
  PROFILE_UPDATE_ERROR_FALLBACK,
} from './consts';

type ProfileModel = {
  name: string;
  surname: string;
  patronymic: string;
  date_birth: string;
  phone: string;
  gender: Gender;
  club: string;
  city: string;
  username: string;
};

const createEmptyProfile = (): ProfileModel => ({
  name: '',
  surname: '',
  patronymic: '',
  date_birth: '',
  phone: '',
  gender: 'male',
  club: '',
  city: '',
  username: '',
});

const toProfileModel = (user: User): ProfileModel => ({
  name: user.name,
  surname: user.surname,
  patronymic: user.patronymic ?? '',
  date_birth: user.date_birth,
  phone: user.phone,
  gender: user.gender,
  club: user.club,
  city: user.city,
  username: user.username,
});

@Component({
  selector: 'app-profile',
  imports: [
    UiAvatarComponent,
    UiButtonComponent,
    UiInputComponent,
    UiLoaderComponent,
    UiRadioGroupComponent,
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComponent {
  readonly #authService = inject(AuthService);
  readonly #userService = inject(UserApiService);
  readonly #destroyRef = inject(DestroyRef);

  readonly #model = signal<ProfileModel>(createEmptyProfile());

  protected readonly GENDER_OPTIONS = GENDER_OPTIONS;
  protected readonly user = this.#userService.userMe;
  protected readonly avatarUrl = computed(() => buildAvatarUrl(this.user()?.avatar_photo));
  protected readonly userFullName = computed(() => {
    const user = this.user();

    return user ? `${user.name} ${user.surname}` : '';
  });
  protected readonly isLoading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly isSaving = signal(false);
  protected readonly isUploadingPhoto = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);
  protected readonly photoError = signal<string | null>(null);
  protected readonly photoSuccess = signal<string | null>(null);
  protected readonly profileForm = form(this.#model, (path) => {
    required(path.name, { message: 'Укажите имя' });
    required(path.surname, { message: 'Укажите фамилию' });
    required(path.date_birth, { message: 'Укажите дату рождения' });
    required(path.phone, { message: 'Укажите телефон' });
    required(path.gender, { message: 'Укажите пол' });
    required(path.club, { message: 'Укажите клуб' });
    required(path.city, { message: 'Укажите город' });
    required(path.username, { message: 'Укажите email' });
    minLength(path.username, 3, { message: 'Минимум 3 символа' });
    maxLength(path.username, 50, { message: 'Максимум 50 символов' });
    email(path.username, { message: 'Некорректный email', when: ({ value }) => !!value() });
  });

  constructor() {
    this.#load();
  }

  protected onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    this.photoError.set(null);
    this.photoSuccess.set(null);
    this.isUploadingPhoto.set(true);

    this.#userService
      .uploadPhoto(file)
      .pipe(
        take(1),
        finalize(() => {
          this.isUploadingPhoto.set(false);
          input.value = '';
        }),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: () => this.photoSuccess.set('Фото обновлено'),
        error: (error: unknown) =>
          this.photoError.set(getApiErrorMessage(error, PROFILE_PHOTO_ERROR_FALLBACK)),
      });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();

    if (this.isSaving()) {
      return;
    }

    const formState = this.profileForm();

    if (formState.invalid()) {
      formState.markAsTouched();
      return;
    }

    const model = this.#model();
    const request: UpdateUserRequest = {
      name: model.name.trim(),
      surname: model.surname.trim(),
      patronymic: model.patronymic.trim() || null,
      date_birth: model.date_birth,
      phone: model.phone.trim(),
      gender: model.gender,
      club: model.club.trim(),
      city: model.city.trim(),
      username: model.username.trim(),
    };

    this.isSaving.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.#userService
      .updateMe(request)
      .pipe(
        switchMap(() => this.#userService.getMe()),
        take(1),
        finalize(() => this.isSaving.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: (user) => {
          this.#model.set(toProfileModel(user));
          this.successMessage.set('Профиль обновлён');
        },
        error: (error: unknown) =>
          this.errorMessage.set(getApiErrorMessage(error, PROFILE_UPDATE_ERROR_FALLBACK)),
      });
  }

  #load(): void {
    this.isLoading.set(true);
    this.loadError.set(null);

    this.#authService
      .loadUser()
      .pipe(
        take(1),
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: (user) => this.#model.set(toProfileModel(user)),
        error: (error: unknown) =>
          this.loadError.set(getApiErrorMessage(error, PROFILE_LOAD_ERROR_FALLBACK)),
      });
  }
}
