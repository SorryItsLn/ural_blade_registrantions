import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '@ural-sword/modules';

import { AUTH_ROUTING_BASE } from '../../auth/consts';
import { HOME_ROUTE, LANDING_URL } from '../consts';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  readonly #isAuthService = inject(AuthService);

  readonly isAuth = this.#isAuthService.isAuth;

  protected readonly HOME_ROUTE = HOME_ROUTE;
  protected readonly LANDING_URL = LANDING_URL;
  protected readonly AUTH_URL = AUTH_ROUTING_BASE;

  protected onClick(): void {
    this.#isAuthService.logout();
  }
}
