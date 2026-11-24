import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';

import { AuthService, UserApiService } from '@ural-sword/modules';

import { REGISTRATION_ROUTING_BASE } from '../registration';
import { AUTH_ROUTING_BASE, AUTH_ROUTING_LINKS } from './consts';

type LoginData = { email: string; password: string };

@Component({
  selector: 'app-auth',
  imports: [FormField, RouterLink],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthComponent {
  readonly #authService = inject(AuthService);
  readonly #userService = inject(UserApiService);
  readonly #router = inject(Router);

  readonly #login = signal<LoginData>({ email: '', password: '' });

  protected readonly REGISTRATION_URL = `/${AUTH_ROUTING_BASE}/${AUTH_ROUTING_LINKS.REGISTRATION}`;
  protected readonly loginForm = form(this.#login);

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const { email, password } = this.#login();
    this.#authService.login({ username: email, password }).subscribe();
    this.#userService.getMe().subscribe();
    this.#router.navigate([REGISTRATION_ROUTING_BASE]);
  }
}
