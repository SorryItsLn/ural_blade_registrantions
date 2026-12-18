import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';

import { AuthService, UserApiService } from '@ural-sword/modules';
import { UiAvatarComponent } from '@ural-sword/shared-ui';

import { buildAvatarUrl } from '../../app/media-url';
import { AUTH_ROUTING_BASE } from '../../auth/consts';
import { PROFILE_BASE } from '../../profile/consts';
import { HOME_ROUTE } from '../consts';

@Component({
  selector: 'app-header',
  imports: [RouterLink, UiAvatarComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  readonly #isAuthService = inject(AuthService);
  readonly #userService = inject(UserApiService);
  readonly #destroyRef = inject(DestroyRef);

  readonly isMenuOpen = input(false);
  readonly menuToggle = output<void>();
  readonly menuClose = output<void>();

  protected readonly isAuth = this.#isAuthService.isAuth;
  protected readonly user = this.#userService.userMe;
  protected readonly avatarUrl = computed(() => buildAvatarUrl(this.user()?.avatar_photo));
  protected readonly userFullName = computed(() => {
    const user = this.user();

    return user ? `${user.name} ${user.surname}` : '';
  });

  protected readonly HOME_ROUTE = HOME_ROUTE;
  protected readonly AUTH_URL = AUTH_ROUTING_BASE;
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

  protected onClick(): void {
    this.menuClose.emit();
    this.#isAuthService.logout();
  }
}
