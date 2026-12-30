import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, pairwise, startWith } from 'rxjs';

import { AuthService } from '@ural-sword/modules';

import { AUTH_ROUTING_BASE } from '../../auth/consts';
import { HeaderComponent } from '../header';
import { SidebarComponent } from '../sidebar';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, HeaderComponent, SidebarComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent {
  readonly #router = inject(Router);
  readonly #authService = inject(AuthService);

  protected readonly isSidebarOpen = signal(false);
  protected readonly fullWidth = toSignal(
    this.#router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.#isFullWidthRoute()),
      startWith(this.#isFullWidthRoute()),
    ),
    { initialValue: false },
  );

  constructor() {
    toObservable(this.#authService.isAuth)
      .pipe(
        pairwise(),
        filter(([wasAuth, isAuth]) => wasAuth && !isAuth),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.#redirectToAuth());
  }

  protected toggleSidebar(): void {
    this.isSidebarOpen.update((isOpen) => !isOpen);
  }

  protected closeSidebar(): void {
    this.isSidebarOpen.set(false);
  }

  #isFullWidthRoute(): boolean {
    let route = this.#router.routerState.snapshot.root;

    while (route.firstChild) {
      route = route.firstChild;
    }

    return route.data['fullWidth'] === true;
  }

  #redirectToAuth(): void {
    if (this.#router.url.startsWith(`/${AUTH_ROUTING_BASE}`)) {
      return;
    }

    void this.#router.navigateByUrl(`/${AUTH_ROUTING_BASE}`);
  }
}
