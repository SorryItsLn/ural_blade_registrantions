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
import { Observable, catchError, finalize, forkJoin, map, of, switchMap, take } from 'rxjs';

import {
  AuthService,
  Nomination,
  NominationApiService,
  RegistrationApiService,
  Tournament,
  TournamentApiService,
  UserApiService,
  getApiErrorMessage,
} from '@ural-sword/modules';

import { AUTH_ROUTING_BASE, AUTH_ROUTING_LINKS } from '../../auth/consts';
import {
  GENDER_LABELS,
  REGISTRATION_ERROR_FALLBACK,
  REGISTRATION_ROUTING_BASE,
  REGISTRATION_ROUTING_LINKS,
} from '../consts';
import { isRegistrationOpen } from '../utils';

type TournamentWithNominations = { tournament: Tournament; nominations: Nomination[] };

@Component({
  selector: 'app-registration-apply',
  imports: [DatePipe, RouterLink],
  templateUrl: './registration-apply.component.html',
  styleUrl: './registration-apply.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrationApplyComponent {
  readonly #tournamentService = inject(TournamentApiService);
  readonly #nominationService = inject(NominationApiService);
  readonly #registrationService = inject(RegistrationApiService);
  readonly #userService = inject(UserApiService);
  readonly #authService = inject(AuthService);
  readonly #router = inject(Router);
  readonly #destroyRef = inject(DestroyRef);

  readonly tournamentId = input<string>();

  readonly #tournamentData = toSignal(
    toObservable(this.tournamentId).pipe(
      switchMap((id) => (id ? this.#tournamentService.getByKey(id) : of(null))),
      map((response) => response?.tournament ?? null),
      switchMap((tournament) => (tournament ? this.#attachNominations(tournament) : of(null))),
      catchError(() => of(null)),
    ),
  );

  readonly #user = toSignal(
    this.#authService.isAuth() ?
      this.#userService.getMe().pipe(catchError(() => of(null)))
    : of(null),
    { initialValue: this.#authService.isAuth() ? undefined : null },
  );

  readonly #selectedNominationIds = signal<Nomination['id'][]>([]);

  protected readonly GENDER_LABELS = GENDER_LABELS;
  protected readonly isAuth = this.#authService.isAuth;
  protected readonly TOURNAMENTS_URL = `/${REGISTRATION_ROUTING_BASE}`;
  protected readonly AUTH_URL = `/${AUTH_ROUTING_BASE}`;
  protected readonly AUTH_REGISTRATION_URL = `/${AUTH_ROUTING_BASE}/${AUTH_ROUTING_LINKS.REGISTRATION}`;
  protected readonly RETURN_URL = this.#router.url;

  protected readonly tournament = computed(() => this.#tournamentData()?.tournament ?? null);
  protected readonly nominations = computed(() => this.#tournamentData()?.nominations ?? []);
  protected readonly user = computed(() => this.#user() ?? null);
  protected readonly isLoading = computed(
    () => this.#tournamentData() === undefined || (this.isAuth() && this.#user() === undefined),
  );
  protected readonly isOpen = computed(() => {
    const tournament = this.tournament();

    return !!tournament && isRegistrationOpen(tournament);
  });
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected isNominationSelected(id: Nomination['id']): boolean {
    return this.#selectedNominationIds().includes(id);
  }

  protected toggleNomination(id: Nomination['id']): void {
    const selected = this.#selectedNominationIds();

    this.#selectedNominationIds.set(
      selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
    );
    this.errorMessage.set(null);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();

    const tournament = this.tournament();
    const user = this.user();

    if (!tournament || !user || this.isSubmitting()) {
      return;
    }

    const nominationIds = this.#selectedNominationIds();

    if (!nominationIds.length) {
      this.errorMessage.set('Выберите хотя бы одну номинацию');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    forkJoin(
      nominationIds.map((nominationId) =>
        this.#registrationService.registerUser({
          tournament_id: tournament.id,
          nomination_id: nominationId,
          user_id: user.id,
        }),
      ),
    )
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

  #attachNominations(tournament: Tournament): Observable<TournamentWithNominations> {
    if (!tournament.nominations.length) {
      return of({ tournament, nominations: [] });
    }

    return forkJoin(
      tournament.nominations.map((key) =>
        this.#nominationService.getByKey(key).pipe(
          map(({ nomination }) => nomination),
          catchError(() => of(null)),
        ),
      ),
    ).pipe(
      map((nominations) => ({
        tournament,
        nominations: nominations.filter((item): item is Nomination => !!item),
      })),
    );
  }
}
