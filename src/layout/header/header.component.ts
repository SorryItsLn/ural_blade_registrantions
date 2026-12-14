import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';

import { AuthService } from '@ural-sword/modules';

import { AUTH_ROUTING_BASE } from '../../auth/consts';
import { MY_TEAMS_BASE } from '../../my-teams/consts';
import { MY_TOURNAMENTS_BASE } from '../../my-tournaments/consts';
import { NOMINATION_BASE } from '../../nomination/consts';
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
  readonly #destroyRef = inject(DestroyRef);

  protected readonly isAuth = this.#isAuthService.isAuth;
  protected readonly isAdmin = this.#isAuthService.isAdmin;
  protected readonly isMenuOpen = signal(false);

  protected readonly HOME_ROUTE = HOME_ROUTE;
  protected readonly LANDING_URL = LANDING_URL;
  protected readonly AUTH_URL = AUTH_ROUTING_BASE;
  protected readonly CREATE_TOURNAMENT_URL = `/${TOURNAMENT_BASE}/${TOURNAMENT_ROUTING_LINKS.CREATE}`;
  protected readonly NOMINATIONS_URL = `/${NOMINATION_BASE}`;
  protected readonly MY_TOURNAMENTS_URL = `/${MY_TOURNAMENTS_BASE}`;
  protected readonly MY_TEAMS_URL = `/${MY_TEAMS_BASE}`;

  constructor() {
    afterNextRender(() => {
      if (!this.#isAuthService.isAuth()) {
        return;
      }

      this.#isAuthService
        .loadUser()
        .pipe(
          catchError(() => of(null)),
          takeUntilDestroyed(this.#destroyRef),
        )
        .subscribe();
    });
  }

  protected toggleMenu(): void {
    this.isMenuOpen.update((isOpen) => !isOpen);
  }

  protected closeMenu(): void {
    this.isMenuOpen.set(false);
  }

  protected onClick(): void {
    this.closeMenu();
    this.#isAuthService.logout();
  }
}
