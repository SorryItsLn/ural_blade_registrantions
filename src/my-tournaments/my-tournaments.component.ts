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
import { catchError, finalize, forkJoin, map, of, take } from 'rxjs';

import {
  Nomination,
  NominationApiService,
  Tournament,
  TournamentApiService,
  UserTournament,
  UserTournamentApiService,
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
  readonly #userTournamentService = inject(UserTournamentApiService);
  readonly #tournamentService = inject(TournamentApiService);
  readonly #nominationService = inject(NominationApiService);
  readonly #destroyRef = inject(DestroyRef);
  readonly #tournamentDetails = signal<Record<string, Tournament>>({});

  protected readonly tournaments = this.#userTournamentService.userTournamentsEntities;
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
      tournaments: this.#userTournamentService.getAll(),
      details: this.#tournamentService.getAll().pipe(
        map(({ tournament }) => tournament),
        catchError(() => of<Tournament[]>([])),
      ),
      nominations: this.#nominationService.getAll().pipe(catchError(() => of(null))),
    })
      .pipe(
        take(1),
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: ({ details }) =>
          this.#tournamentDetails.set(
            Object.fromEntries(details.map((tournament) => [tournament.id, tournament])),
          ),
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
