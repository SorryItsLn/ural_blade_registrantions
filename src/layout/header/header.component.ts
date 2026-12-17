import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';

import { AuthService, UserApiService } from '@ural-sword/modules';
import { UiAvatarComponent, UiButtonComponent } from '@ural-sword/shared-ui';

import { buildAvatarUrl } from '../../app/media-url';
import { AUTH_ROUTING_BASE } from '../../auth/consts';
import { MY_TEAMS_BASE } from '../../my-teams/consts';
import { MY_TOURNAMENTS_BASE } from '../../my-tournaments/consts';
import { NOMINATION_BASE } from '../../nomination/consts';
import { PROFILE_BASE } from '../../profile/consts';
import { TOURNAMENT_BASE, TOURNAMENT_ROUTING_LINKS } from '../../tournament/consts';
import { HOME_ROUTE } from '../consts';

@Component({
  selector: 'app-header',
  imports: [RouterLink, UiAvatarComponent, UiButtonComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  readonly #isAuthService = inject(AuthService);
  readonly #userService = inject(UserApiService);
  readonly #destroyRef = inject(DestroyRef);

  protected readonly isAuth = this.#isAuthService.isAuth;
  protected readonly isAdmin = this.#isAuthService.isAdmin;
  protected readonly isMenuOpen = signal(false);
  protected readonly user = this.#userService.userMe;
  protected readonly avatarUrl = computed(() => buildAvatarUrl(this.user()?.avatar_photo));
  protected readonly userFullName = computed(() => {
    const user = this.user();

    return user ? `${user.name} ${user.surname}` : '';
  });

  protected readonly HOME_ROUTE = HOME_ROUTE;
  protected readonly AUTH_URL = AUTH_ROUTING_BASE;
  protected readonly CREATE_TOURNAMENT_URL = `/${TOURNAMENT_BASE}/${TOURNAMENT_ROUTING_LINKS.CREATE}`;
  protected readonly NOMINATIONS_URL = `/${NOMINATION_BASE}`;
  protected readonly MY_TOURNAMENTS_URL = `/${MY_TOURNAMENTS_BASE}`;
  protected readonly MY_TEAMS_URL = `/${MY_TEAMS_BASE}`;
  protected readonly PROFILE_URL = `/${PROFILE_BASE}`;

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
