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
import { form } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { catchError, finalize, of, switchMap, take } from 'rxjs';

import { AuthService, getApiErrorMessage } from '@ural-sword/modules';
import { UiButtonComponent, UiInputComponent } from '@ural-sword/shared-ui';

import { REGISTRATION_ROUTING_BASE } from '../registration';
import { AUTH_LOGIN_ERROR_FALLBACK, AUTH_ROUTING_BASE, AUTH_ROUTING_LINKS } from './consts';

type LoginData = { email: string; password: string };

@Component({
  selector: 'app-auth',
  imports: [RouterLink, UiButtonComponent, UiInputComponent],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthComponent {
  readonly #authService = inject(AuthService);
  readonly #router = inject(Router);
  readonly #destroyRef = inject(DestroyRef);

  readonly returnUrl = input<string>();

  readonly #login = signal<LoginData>({ email: '', password: '' });

  protected readonly REGISTRATION_URL = `/${AUTH_ROUTING_BASE}/${AUTH_ROUTING_LINKS.REGISTRATION}`;
  protected readonly registrationQueryParams = computed(() =>
    this.returnUrl() ? { returnUrl: this.returnUrl() } : {},
  );
  protected readonly loginForm = form(this.#login);
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected onSubmit(event: Event): void {
    event.preventDefault();

    if (this.isSubmitting()) {
      return;
    }

    const { email, password } = this.#login();

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.#authService
      .login({ username: email, password })
      .pipe(
        switchMap(() => this.#authService.loadUser().pipe(catchError(() => of(null)))),
        take(1),
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: () => void this.#router.navigateByUrl(this.#redirectUrl()),
        error: (error: unknown) =>
          this.errorMessage.set(getApiErrorMessage(error, AUTH_LOGIN_ERROR_FALLBACK)),
      });
  }

  #redirectUrl(): string {
    const returnUrl = this.returnUrl();

    return returnUrl?.startsWith('/') && !returnUrl.startsWith('//') ?
        returnUrl
      : `/${REGISTRATION_ROUTING_BASE}`;
  }
}
