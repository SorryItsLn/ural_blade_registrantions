import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { CalendarDays, Clock, MapPin, Maximize2 } from 'lucide-angular';
import { catchError, finalize, forkJoin, map, of, switchMap, take } from 'rxjs';

import {
  AuthService,
  NominationApiService,
  RegistrationApiService,
  TeamApiService,
  TournamentApiService,
  getApiErrorMessage,
} from '@ural-sword/modules';
import {
  UiAvatarComponent,
  UiBadgeComponent,
  UiButtonComponent,
  UiIconButtonComponent,
  UiIconComponent,
  UiLinkifiedTextComponent,
  UiLoaderComponent,
  UiModalComponent,
  UiPhotoViewerComponent,
  UiSelectComponent,
} from '@ural-sword/shared-ui';

import { buildAvatarUrl } from '../../app/media-url';
import { AUTH_ROUTING_BASE, AUTH_ROUTING_LINKS } from '../../auth/consts';
import { TeamFormModalComponent } from '../../my-teams/team-form-modal';
import {
  GENDER_OPTIONS,
  REGISTRATION_ERROR_FALLBACK,
  REGISTRATION_ROUTING_BASE,
  REGISTRATION_ROUTING_LINKS,
} from '../consts';
import { isRegistrationOpen } from '../utils';

@Component({
  selector: 'app-registration-apply',
  imports: [
    DatePipe,
    RouterLink,
    TeamFormModalComponent,
    UiAvatarComponent,
    UiBadgeComponent,
    UiButtonComponent,
    UiIconButtonComponent,
    UiIconComponent,
    UiLinkifiedTextComponent,
    UiLoaderComponent,
    UiPhotoViewerComponent,
    UiModalComponent,
    UiSelectComponent,
  ],
  templateUrl: './registration-apply.component.html',
  styleUrl: './registration-apply.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrationApplyComponent {
  readonly #tournamentService = inject(TournamentApiService);
  readonly #nominationService = inject(NominationApiService);
  readonly #teamService = inject(TeamApiService);
  readonly #registrationService = inject(RegistrationApiService);
  readonly #authService = inject(AuthService);
  readonly #router = inject(Router);
  readonly #destroyRef = inject(DestroyRef);

  readonly tournamentId = input<string>();

  readonly #tournamentData = toSignal(
    toObservable(this.tournamentId).pipe(
      switchMap((id) => (id ? this.#tournamentService.getByKey(id) : of(null))),
      map((response) => response?.tournament ?? null),
      catchError(() => of(null)),
    ),
  );

  readonly #user = toSignal(
    this.#authService.isAuth() ?
      this.#authService.loadUser().pipe(catchError(() => of(null)))
    : of(null),
    { initialValue: this.#authService.isAuth() ? undefined : null },
  );

  readonly #registrationData = toSignal(
    toObservable(this.tournamentId).pipe(
      switchMap((id) =>
        id && this.#authService.isAuth() ?
          this.#registrationService.listRegistrationTournament(id).pipe(catchError(() => of(null)))
        : of(null),
      ),
    ),
  );

  readonly #selectedNominationNames = signal<string[]>([]);

  protected readonly isAuth = this.#authService.isAuth;
  protected readonly TOURNAMENTS_URL = `/${REGISTRATION_ROUTING_BASE}`;
  protected readonly AUTH_URL = `/${AUTH_ROUTING_BASE}`;
  protected readonly AUTH_REGISTRATION_URL = `/${AUTH_ROUTING_BASE}/${AUTH_ROUTING_LINKS.REGISTRATION}`;
  protected readonly RETURN_URL = this.#router.url;
  protected readonly MAP_PIN_ICON = MapPin;
  protected readonly EXPAND_ICON = Maximize2;
  protected readonly CALENDAR_ICON = CalendarDays;
  protected readonly CLOCK_ICON = Clock;

  protected readonly tournament = computed(() => this.#tournamentData() ?? null);
  protected readonly nominations = computed(() => {
    return this.tournament()?.nominations ?? [];
  });
  protected readonly teams = this.#teamService.teamsEntities;
  protected readonly selectedTeamId = signal<string>('');
  protected readonly captainTeams = computed(() => {
    const user = this.user();

    return user ? this.teams().filter((team) => team.creator === user.id) : [];
  });
  protected readonly teamOptions = computed(() =>
    this.captainTeams().map((team) => ({ value: team.id, label: team.name })),
  );
  protected readonly registeredNominationIds = computed(() => {
    const data = this.#registrationData();
    const user = this.user();
    const ids = new Set<string>();

    if (!data || !user) {
      return ids;
    }

    const teamIds = new Set(this.captainTeams().map((team) => team.id));

    for (const nomination of data.nomination_single ?? []) {
      if (nomination.users.some((entry) => entry.user_id === user.id)) {
        ids.add(nomination.nomination_id);
      }
    }

    for (const nomination of data.nomination_mass ?? []) {
      if (nomination.teams.some((team) => teamIds.has(team.team_id))) {
        ids.add(nomination.nomination_id);
      }
    }

    return ids;
  });
  protected readonly nominationGroups = computed(() => {
    const nominations = this.nominations();

    return [
      { title: 'Одиночные', mass: false },
      { title: 'Массовые', mass: true },
    ]
      .map(({ title, mass }) => ({
        title,
        mass,
        genders: GENDER_OPTIONS.map(({ value }) => ({
          title: value === 'male' ? 'Мужские' : 'Женские',
          nominations: nominations.filter(
            (nomination) => (nomination.mass === true) === mass && nomination.gender === value,
          ),
        })).filter((group) => group.nominations.length),
      }))
      .filter((group) => group.genders.length);
  });
  protected readonly user = computed(() => this.#user() ?? null);
  protected readonly isLoading = computed(
    () => this.#tournamentData() === undefined || (this.isAuth() && this.#user() === undefined),
  );
  protected readonly isOpen = computed(() => {
    const tournament = this.tournament();

    return !!tournament && isRegistrationOpen(tournament);
  });
  protected readonly isCreateTeamOpen = signal(false);
  protected readonly isRegistrationOpen = signal(false);
  protected readonly viewerPhoto = signal<string | null>(null);
  protected readonly viewerAlt = signal('');
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  constructor() {
    forkJoin({
      nominations: this.#nominationService.getAll().pipe(catchError(() => of(null))),
      teams: this.#teamService.getAll().pipe(catchError(() => of(null))),
    })
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe();
  }

  protected getTournamentAvatar(photo: string | null): string | null {
    return buildAvatarUrl(photo);
  }

  protected isNominationSelected(id: string): boolean {
    return this.#selectedNominationNames().includes(id);
  }

  protected isNominationRegistered(id: string): boolean {
    return this.registeredNominationIds().has(id);
  }

  protected toggleNomination(id: string): void {
    const selected = this.#selectedNominationNames();

    this.#selectedNominationNames.set(
      selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
    );
    this.errorMessage.set(null);
  }

  protected onTeamSelected(teamId: string): void {
    this.selectedTeamId.set(teamId);
    this.errorMessage.set(null);
  }

  protected openPhoto(src: string, alt: string): void {
    this.viewerPhoto.set(src);
    this.viewerAlt.set(alt);
  }

  protected closePhoto(): void {
    this.viewerPhoto.set(null);
  }

  protected openRegistration(): void {
    this.isRegistrationOpen.set(true);
  }

  protected closeRegistration(): void {
    if (this.isSubmitting() || this.isCreateTeamOpen()) {
      return;
    }

    this.isRegistrationOpen.set(false);
  }

  protected openCreateTeam(): void {
    this.isCreateTeamOpen.set(true);
  }

  protected closeCreateTeam(): void {
    this.isCreateTeamOpen.set(false);
  }

  protected onTeamCreated(): void {
    this.isCreateTeamOpen.set(false);
    const existingIds = new Set(this.captainTeams().map((team) => team.id));

    this.#teamService
      .getAll()
      .pipe(
        take(1),
        catchError(() => of(null)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe(() => {
        const createdTeam = this.captainTeams().find((team) => !existingIds.has(team.id));

        if (createdTeam) {
          this.selectedTeamId.set(createdTeam.id);
        }
      });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();

    const tournamentId = this.tournamentId();
    const user = this.user();

    if (!tournamentId || !user || this.isSubmitting()) {
      return;
    }

    const nominationNames = this.#selectedNominationNames();
    const registeredNominationIds = this.registeredNominationIds();
    const selectedNominations = this.#nominationService
      .nominationsEntities()
      .filter(
        (nomination) =>
          nominationNames.includes(nomination.name) && !registeredNominationIds.has(nomination.id),
      );
    const individualNominations = selectedNominations.filter((nomination) => !nomination.mass);
    const massNominations = selectedNominations.filter((nomination) => nomination.mass === true);
    const teamId = this.selectedTeamId();

    if (!selectedNominations.length) {
      this.errorMessage.set('Выберите хотя бы одну номинацию');
      return;
    }

    if (massNominations.length && !teamId) {
      this.errorMessage.set('Для массовых номинаций выберите команду');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    forkJoin([
      ...individualNominations.map((nomination) =>
        this.#registrationService.registerUser({
          tournament_id: tournamentId,
          nomination_id: nomination.id,
          user_id: user.id,
        }),
      ),
      ...massNominations.map((nomination) =>
        this.#registrationService.registerTeam({
          team_id: teamId,
          tournament_id: tournamentId,
          nomination_id: nomination.id,
        }),
      ),
    ])
      .pipe(
        take(1),
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: () =>
          void this.#router.navigateByUrl(
            `/${REGISTRATION_ROUTING_BASE}/${REGISTRATION_ROUTING_LINKS.SUCCESS}`,
          ),
        error: (error: unknown) =>
          this.errorMessage.set(getApiErrorMessage(error, REGISTRATION_ERROR_FALLBACK)),
      });
  }
}
