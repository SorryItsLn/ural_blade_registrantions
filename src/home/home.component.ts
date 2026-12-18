import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';

import { AuthService, TournamentApiService } from '@ural-sword/modules';
import { UiButtonComponent } from '@ural-sword/shared-ui';

import { AUTH_ROUTING_BASE } from '../auth/consts';
import { TOURNAMENTS_ROUTE } from '../layout/consts';
import { MY_TEAMS_BASE, MY_TEAMS_ROUTING_LINKS } from '../my-teams/consts';
import { REGISTRATION_ROUTING_BASE, REGISTRATION_ROUTING_LINKS } from '../registration/consts';

type HomeFeature = { title: string; text: string };

const HOME_FEATURES: readonly HomeFeature[] = [
  { title: 'Найдите турнир', text: 'Смотрите актуальные турниры и выбирайте подходящий.' },
  { title: 'Зарегистрируйтесь', text: 'Отправьте заявку и следите за своими регистрациями.' },
  { title: 'Соберите команду', text: 'Создайте команду, добавьте бойцов и саппортов.' },
];

const UPCOMING_TOURNAMENTS_LIMIT = 3;

@Component({
  selector: 'app-home',
  imports: [DatePipe, RouterLink, UiButtonComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  readonly #authService = inject(AuthService);
  readonly #tournamentService = inject(TournamentApiService);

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

  protected readonly TOURNAMENTS_ROUTE = TOURNAMENTS_ROUTE;
  protected readonly APPLY_URL = `/${REGISTRATION_ROUTING_BASE}/${REGISTRATION_ROUTING_LINKS.APPLY}`;
  protected readonly CREATE_TEAM_ROUTE = `/${MY_TEAMS_BASE}/${MY_TEAMS_ROUTING_LINKS.CREATE}`;
  protected readonly AUTH_ROUTE = `/${AUTH_ROUTING_BASE}`;
  protected readonly isAuth = this.#authService.isAuth;
  protected readonly features = HOME_FEATURES;
  protected readonly upcomingTournaments = computed(() => this.#tournaments() ?? []);
  protected readonly isLoading = computed(() => this.#tournaments() === undefined);
  protected readonly createTeamLink = computed(() =>
    this.isAuth() ? this.CREATE_TEAM_ROUTE : this.AUTH_ROUTE,
  );
  protected readonly createTeamQueryParams = computed(() =>
    this.isAuth() ? null : { returnUrl: this.CREATE_TEAM_ROUTE },
  );
}
