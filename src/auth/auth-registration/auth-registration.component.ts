import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { email, form, maxLength, minLength, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { catchError, finalize, of, switchMap, take } from 'rxjs';

import {
  AuthService,
  CreateUserRequest,
  Gender,
  UserApiService,
  getApiErrorMessage,
} from '@ural-sword/modules';
import {
  UiButtonComponent,
  UiCheckboxComponent,
  UiInputComponent,
  UiRadioGroupComponent,
} from '@ural-sword/shared-ui';

import { GENDER_OPTIONS, REGISTRATION_ROUTING_BASE } from '../../registration/consts';
import { AUTH_REGISTRATION_ERROR_FALLBACK, AUTH_ROUTING_BASE } from '../consts';

type RegistrationModel = {
  surname: string;
  name: string;
  patronymic: string;
  date_birth: string;
  gender: Gender;
  club: string;
  city: string;
  phone: string;
  username: string;
  password: string;
  consent: boolean;
};

const createEmptyRegistration = (): RegistrationModel => ({
  surname: '',
  name: '',
  patronymic: '',
  date_birth: '',
  gender: 'male',
  club: '',
  city: '',
  phone: '',
  username: '',
  password: '',
  consent: false,
});

@Component({
  selector: 'app-auth-registration',
  imports: [
    RouterLink,
    UiButtonComponent,
    UiCheckboxComponent,
    UiInputComponent,
    UiRadioGroupComponent,
  ],
  templateUrl: './auth-registration.component.html',
  styleUrl: './auth-registration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthRegistrationComponent {
  readonly #userService = inject(UserApiService);
  readonly #authService = inject(AuthService);
  readonly #router = inject(Router);
  readonly #destroyRef = inject(DestroyRef);

  readonly returnUrl = input<string>();

  readonly #model = signal<RegistrationModel>(createEmptyRegistration());

  protected readonly GENDER_OPTIONS = GENDER_OPTIONS;
  protected readonly SIGN_IN_URL = `/${AUTH_ROUTING_BASE}`;
  protected readonly signInQueryParams = computed(() =>
    this.returnUrl() ? { returnUrl: this.returnUrl() } : {},
  );
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly registrationForm = form(this.#model, (path) => {
    required(path.surname, { message: 'Укажите фамилию' });
    required(path.name, { message: 'Укажите имя' });
    required(path.date_birth, { message: 'Укажите дату рождения' });
    required(path.club, { message: 'Укажите клуб' });
    required(path.city, { message: 'Укажите город' });
    required(path.phone, { message: 'Укажите телефон' });
    required(path.username, { message: 'Укажите email' });
    email(path.username, { message: 'Некорректный email', when: ({ value }) => !!value() });
    required(path.password, { message: 'Укажите пароль' });
    minLength(path.password, 8, { message: 'Минимум 8 символов', when: ({ value }) => !!value() });
    maxLength(path.password, 72, { message: 'Максимум 72 символа' });
    required(path.consent, { message: 'Нужно согласие на обработку данных' });
  });

  protected onSubmit(event: Event): void {
    event.preventDefault();

    if (this.isSubmitting()) {
      return;
    }

    const formState = this.registrationForm();

    if (formState.invalid()) {
      formState.markAsTouched();
      return;
    }

    const model = this.#model();
    const request: CreateUserRequest = {
      surname: model.surname,
      name: model.name,
      patronymic: model.patronymic || null,
      date_birth: model.date_birth,
      gender: model.gender,
      phone: model.phone,
      club: model.club,
      city: model.city,
      username: model.username,
      password: model.password,
    };

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.#userService
      .create(request)
      .pipe(
        switchMap(() =>
          this.#authService.login({ username: model.username, password: model.password }),
        ),
        switchMap(() => this.#authService.loadUser().pipe(catchError(() => of(null)))),
        take(1),
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: () => void this.#router.navigateByUrl(this.#redirectUrl()),
        error: (error: unknown) =>
          this.errorMessage.set(getApiErrorMessage(error, AUTH_REGISTRATION_ERROR_FALLBACK)),
      });
  }

  #redirectUrl(): string {
    const returnUrl = this.returnUrl();

    return returnUrl?.startsWith('/') && !returnUrl.startsWith('//') ?
        returnUrl
      : `/${REGISTRATION_ROUTING_BASE}`;
  }
}
