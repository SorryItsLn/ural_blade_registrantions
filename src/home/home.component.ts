import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import type { LucideIconData } from 'lucide-angular';
import { ArrowRight, ClipboardCheck, Search, UserPlus, UsersRound } from 'lucide-angular';
import { catchError, map, of } from 'rxjs';

import { AuthService, TournamentApiService, UserApiService } from '@ural-sword/modules';
import { UiButtonComponent, UiIconComponent } from '@ural-sword/shared-ui';

import { buildAvatarUrl } from '../app/media-url';
import { AUTH_ROUTING_BASE } from '../auth/consts';
import { TOURNAMENTS_ROUTE } from '../layout/consts';
import { MY_TEAMS_BASE, MY_TEAMS_ROUTING_LINKS } from '../my-teams/consts';
import { REGISTRATION_ROUTING_BASE, REGISTRATION_ROUTING_LINKS } from '../registration/consts';

type HomeFeature = { title: string; text: string; icon: LucideIconData };

const HOME_FEATURES: readonly HomeFeature[] = [
  {
    title: 'Найдите турнир',
    text: 'Смотрите актуальные турниры и выбирайте подходящий.',
    icon: Search,
  },
  {
    title: 'Зарегистрируйтесь',
    text: 'Отправьте заявку и следите за своими регистрациями.',
    icon: ClipboardCheck,
  },
  {
    title: 'Соберите команду',
    text: 'Создайте команду, добавьте бойцов и саппортов.',
    icon: UsersRound,
  },
];

const UPCOMING_TOURNAMENTS_LIMIT = 3;

@Component({
  selector: 'app-home',
  imports: [DatePipe, RouterLink, UiButtonComponent, UiIconComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  readonly #authService = inject(AuthService);
  readonly #tournamentService = inject(TournamentApiService);
  readonly #userService = inject(UserApiService);

  readonly #tournaments = toSignal(
    this.#tournamentService.getAll({ actual: 'yes' }).pipe(
      map(({ tournament }) =>
        [...tournament]
          .sort((first, second) => first.date_start.localeCompare(second.date_start))
          .slice(0, UPCOMING_TOURNAMENTS_LIMIT),
      ),
      catchError(() => of([])),
    ),
    { initialValue: undefined },
  );

  constructor() {
    this.#userService.getByKey('deeb7b59-8090-44f0-a972-64a9f9930e67').subscribe();
  }

  protected readonly TOURNAMENTS_ROUTE = TOURNAMENTS_ROUTE;
  protected readonly APPLY_URL = `/${REGISTRATION_ROUTING_BASE}/${REGISTRATION_ROUTING_LINKS.APPLY}`;
  protected readonly CREATE_TEAM_ROUTE = `/${MY_TEAMS_BASE}/${MY_TEAMS_ROUTING_LINKS.CREATE}`;
  protected readonly AUTH_ROUTE = `/${AUTH_ROUTING_BASE}`;
  protected readonly isAuth = this.#authService.isAuth;
  protected readonly features = HOME_FEATURES;
  protected readonly ARROW_RIGHT_ICON = ArrowRight;
  protected readonly USER_PLUS_ICON = UserPlus;
  protected readonly upcomingTournaments = computed(() => this.#tournaments() ?? []);
  protected readonly isLoading = computed(() => this.#tournaments() === undefined);
  protected readonly createTeamLink = computed(() =>
    this.isAuth() ? this.CREATE_TEAM_ROUTE : this.AUTH_ROUTE,
  );
  protected readonly createTeamQueryParams = computed(() =>
    this.isAuth() ? null : { returnUrl: this.CREATE_TEAM_ROUTE },
  );

  protected getTournamentAvatar(photo: string | null): string | null {
    return buildAvatarUrl(photo);
  }
}
