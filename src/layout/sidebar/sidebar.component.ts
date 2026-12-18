import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  CalendarCheck,
  CirclePlus,
  House,
  ListChecks,
  Moon,
  Sun,
  Trophy,
  Users,
} from 'lucide-angular';

import { AuthService } from '@ural-sword/modules';
import { UiIconComponent } from '@ural-sword/shared-ui';

import { MY_TEAMS_BASE } from '../../my-teams/consts';
import { MY_TOURNAMENTS_BASE } from '../../my-tournaments/consts';
import { NOMINATION_BASE } from '../../nomination/consts';
import { TOURNAMENT_BASE, TOURNAMENT_ROUTING_LINKS } from '../../tournament/consts';
import { HOME_ROUTE, TOURNAMENTS_ROUTE } from '../consts';

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'theme';

function getStoredTheme(): Theme | null {
  if (typeof localStorage === 'undefined') {
    return null;
  }

  try {
    const theme = localStorage.getItem(THEME_STORAGE_KEY);

    return theme === 'light' || theme === 'dark' ? theme : null;
  } catch {
    return null;
  }
}

function getInitialTheme(): Theme {
  const stored = getStoredTheme();

  if (stored) {
    return stored;
  }

  const prefersDark =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  return prefersDark ? 'dark' : 'light';
}

function applyTheme(theme: Theme): void {
  document.documentElement.dataset['theme'] = theme;
}

function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    return;
  }
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, UiIconComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  readonly #authService = inject(AuthService);
  readonly #theme = signal<Theme>(getInitialTheme());

  readonly isOpen = input(false);
  readonly closed = output<void>();

  protected readonly isAuth = this.#authService.isAuth;
  protected readonly isAdmin = this.#authService.isAdmin;
  protected readonly isDarkTheme = computed(() => this.#theme() === 'dark');
  protected readonly themeIcon = computed(() => (this.isDarkTheme() ? Moon : Sun));
  protected readonly HOME_ICON = House;
  protected readonly TOURNAMENTS_ICON = Trophy;
  protected readonly MY_TOURNAMENTS_ICON = CalendarCheck;
  protected readonly MY_TEAMS_ICON = Users;
  protected readonly NOMINATIONS_ICON = ListChecks;
  protected readonly CREATE_TOURNAMENT_ICON = CirclePlus;
  protected readonly HOME_ROUTE = HOME_ROUTE;
  protected readonly TOURNAMENTS_ROUTE = TOURNAMENTS_ROUTE;
  protected readonly MY_TOURNAMENTS_URL = `/${MY_TOURNAMENTS_BASE}`;
  protected readonly MY_TEAMS_URL = `/${MY_TEAMS_BASE}`;
  protected readonly NOMINATIONS_URL = `/${NOMINATION_BASE}`;
  protected readonly CREATE_TOURNAMENT_URL = `/${TOURNAMENT_BASE}/${TOURNAMENT_ROUTING_LINKS.CREATE}`;

  constructor() {
    applyTheme(this.#theme());
  }

  protected close(): void {
    this.closed.emit();
  }

  protected toggleTheme(): void {
    const theme: Theme = this.#theme() === 'dark' ? 'light' : 'dark';

    this.#theme.set(theme);
    applyTheme(theme);
    saveTheme(theme);
  }
}
