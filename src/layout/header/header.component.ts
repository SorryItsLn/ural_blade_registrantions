import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '@ural-sword/modules';

import { AUTH_ROUTING_BASE } from '../../auth/consts';
import { TOURNAMENT_BASE, TOURNAMENT_ROUTING_LINKS } from '../../tournament/consts';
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

  protected readonly isAuth = this.#isAuthService.isAuth;
  protected readonly isAdmin = this.#isAuthService.isAdmin;

  protected readonly HOME_ROUTE = HOME_ROUTE;
  protected readonly LANDING_URL = LANDING_URL;
  protected readonly AUTH_URL = AUTH_ROUTING_BASE;
  protected readonly CREATE_TOURNAMENT_URL = `/${TOURNAMENT_BASE}/${TOURNAMENT_ROUTING_LINKS.CREATE}`;

  protected onClick(): void {
    this.#isAuthService.logout();
  }
}
