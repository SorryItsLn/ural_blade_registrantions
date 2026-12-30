import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CalendarDays, Clock, MapPin } from 'lucide-angular';
import { catchError, finalize, forkJoin, map, of, switchMap, take } from 'rxjs';

import {
  AuthService,
  Nomination,
  NominationApiService,
  RegistrationApiService,
  TeamApiService,
  Tournament,
  TournamentApiService,
  UserTournament,
  UserTournamentNomination,
  getApiErrorMessage,
  getNominationLabel,
} from '@ural-sword/modules';
import {
  UiAvatarComponent,
  UiBadgeComponent,
  UiButtonComponent,
  UiIconComponent,
  UiLinkifiedTextComponent,
  UiLoaderComponent,
  UiSearchComponent,
  matchesTrigramSearch,
} from '@ural-sword/shared-ui';

import { buildAvatarUrl } from '../app/media-url';
import { TOURNAMENTS_ROUTE } from '../layout/consts';
import {
  REGISTRATION_ROUTING_BASE,
  REGISTRATION_ROUTING_LINKS,
  REGISTRATION_STATUS_LABELS,
} from '../registration/consts';
import { RegistrationStatus, getRegistrationStatus } from '../registration/utils';
import { MY_TOURNAMENTS_ERROR_FALLBACK } from './consts';
import { buildMyTournamentsData } from './utils';
import type { MyTournamentCounts } from './utils';

@Component({
  selector: 'app-my-tournaments',
  imports: [
    DatePipe,
    RouterLink,
    UiAvatarComponent,
    UiBadgeComponent,
    UiButtonComponent,
    UiIconComponent,
    UiLinkifiedTextComponent,
    UiLoaderComponent,
    UiSearchComponent,
  ],
  templateUrl: './my-tournaments.component.html',
  styleUrl: './my-tournaments.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyTournamentsComponent {
  readonly #authService = inject(AuthService);
  readonly #tournamentService = inject(TournamentApiService);
  readonly #nominationService = inject(NominationApiService);
  readonly #registrationService = inject(RegistrationApiService);
  readonly #teamService = inject(TeamApiService);
  readonly #destroyRef = inject(DestroyRef);
  readonly #tournamentDetails = signal<Record<string, Tournament>>({});
  readonly #participantCounts = signal<Record<string, MyTournamentCounts>>({});

  protected readonly tournaments = signal<UserTournament[]>([]);
  protected readonly TOURNAMENTS_URL = TOURNAMENTS_ROUTE;
  protected readonly APPLY_URL = `/${REGISTRATION_ROUTING_BASE}/${REGISTRATION_ROUTING_LINKS.APPLY}`;
  protected readonly REGISTRATION_STATUS_LABELS = REGISTRATION_STATUS_LABELS;
  protected readonly MAP_PIN_ICON = MapPin;
  protected readonly CALENDAR_ICON = CalendarDays;
  protected readonly CLOCK_ICON = Clock;
  protected readonly searchQuery = signal('');
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly filteredTournaments = computed(() => {
    const query = this.searchQuery();

    if (!query.trim()) {
      return this.tournaments();
    }

    return this.tournaments().filter((tournament) =>
      matchesTrigramSearch(
        query,
        getMyTournamentSearchText(tournament, this.getTournamentDetails(tournament.tournament_id)),
      ),
    );
  });

  constructor() {
    this.#load();
  }

  protected onSearch(value: string): void {
    this.searchQuery.set(value);
  }

  protected formatNomination(nomination: UserTournamentNomination): string {
    return getNominationLabel(this.#findNomination(nomination) ?? nomination);
  }

  protected getSingleNominations(
    nominations: UserTournamentNomination[],
  ): UserTournamentNomination[] {
    return nominations.filter((nomination) => this.#findNomination(nomination)?.mass !== true);
  }

  protected getMassNominations(
    nominations: UserTournamentNomination[],
  ): UserTournamentNomination[] {
    return nominations.filter((nomination) => this.#findNomination(nomination)?.mass === true);
  }

  protected getTournamentDetails(id: string): Tournament | null {
    return this.#tournamentDetails()[id] ?? null;
  }

  protected getParticipantCounts(id: string): MyTournamentCounts {
    return this.#participantCounts()[id] ?? { users: 0, teams: 0 };
  }

  protected getStatus(tournament: Tournament): RegistrationStatus {
    return getRegistrationStatus(tournament);
  }

  protected getTournamentAvatar(photo: string | null): string | null {
    return buildAvatarUrl(photo);
  }

  protected formatTime(value: string): string {
    return value.slice(0, 5);
  }

  #findNomination(nomination: UserTournamentNomination): Nomination | null {
    return (
      this.#nominationService
        .nominationsEntities()
        .find((item) => item.id === nomination.nomination_id) ?? null
    );
  }

  #load(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      user: this.#authService.loadUser(),
      teams: this.#teamService.getAll().pipe(
        map(({ teams }) => teams),
        catchError(() => of([])),
      ),
      current: this.#tournamentService.getAll({ actual: 'yes' }).pipe(
        map(({ tournament }) => tournament),
        catchError(() => of([])),
      ),
      past: this.#tournamentService.getAll({ actual: 'no' }).pipe(
        map(({ tournament }) => tournament),
        catchError(() => of([])),
      ),
      nominations: this.#nominationService.getAll().pipe(catchError(() => of(null))),
    })
      .pipe(
        switchMap(({ user, teams, current, past }) => {
          const allTournaments = [...current, ...past];
          const registrations$ =
            allTournaments.length ?
              forkJoin(
                allTournaments.map((tournament) =>
                  this.#registrationService
                    .listRegistrationTournament(tournament.id)
                    .pipe(catchError(() => of(null))),
                ),
              )
            : of([]);

          return registrations$.pipe(
            map((registrations) => ({ user, teams, registrations, allTournaments })),
          );
        }),
        take(1),
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: ({ user, teams, registrations, allTournaments }) => {
          const data = buildMyTournamentsData(allTournaments, registrations, user, teams);
          this.tournaments.set(data.tournaments);
          this.#tournamentDetails.set(data.details);
          this.#participantCounts.set(data.counts);
        },
        error: (error: unknown) =>
          this.errorMessage.set(getApiErrorMessage(error, MY_TOURNAMENTS_ERROR_FALLBACK)),
      });
  }
}

function getMyTournamentSearchText(
  registration: UserTournament,
  tournament: Tournament | null,
): string {
  const registeredNominations = registration.nominations ?? [];
  const tournamentNominations = tournament?.nominations ?? [];

  return [
    registration.tournament,
    tournament?.name ?? '',
    tournament?.city ?? '',
    tournament?.description ?? '',
    ...registeredNominations.map((nomination) => nomination.name),
    ...tournamentNominations.map((nomination) => `${nomination.name} ${nomination.prefix ?? ''}`),
  ].join(' ');
}
