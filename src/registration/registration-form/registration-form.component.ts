import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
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

import {
  GENDERS,
  GENDER_LABELS,
  REGISTRATION_ERROR_FALLBACK,
  REGISTRATION_ROUTING_BASE,
  REGISTRATION_ROUTING_LINKS,
} from '../consts';
import { isRegistrationOpen } from '../utils';

type TournamentWithNominations = { tournament: Tournament; nominations: Nomination[] };

@Component({
  selector: 'app-registration-form',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './registration-form.component.html',
  styleUrl: './registration-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrationFormComponent {
  readonly #tournamentService = inject(TournamentApiService);
  readonly #nominationService = inject(NominationApiService);
  readonly #registrationService = inject(RegistrationApiService);
  readonly #userService = inject(UserApiService);
  readonly #authService = inject(AuthService);
  readonly #formBuilder = inject(NonNullableFormBuilder);
  readonly #router = inject(Router);
  readonly #destroyRef = inject(DestroyRef);

  readonly #openTournament = toSignal(
    this.#tournamentService.getAll({ actual: 'yes' }).pipe(
      map(({ tournament }) => tournament.find((item) => isRegistrationOpen(item)) ?? null),
      switchMap((tournament) => (tournament ? this.#attachNominations(tournament) : of(null))),
      catchError(() => of(null)),
    ),
  );

  protected readonly GENDERS = GENDERS;
  protected readonly GENDER_LABELS = GENDER_LABELS;

  protected readonly tournament = computed(() => this.#openTournament()?.tournament ?? null);
  protected readonly nominations = computed(() => this.#openTournament()?.nominations ?? []);
  protected readonly isLoading = computed(() => this.#openTournament() === undefined);
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = this.#formBuilder.group({
    surname: ['', Validators.required],
    name: ['', Validators.required],
    patronymic: [''],
    date_birth: ['', Validators.required],
    gender: this.#formBuilder.control<(typeof GENDERS)[number]>('male', Validators.required),
    phone: ['', Validators.required],
    club: ['', Validators.required],
    city: ['', Validators.required],
    username: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
    nominationIds: this.#formBuilder.control<Nomination['id'][]>([], Validators.required),
    consent: [false, Validators.requiredTrue],
  });

  protected isNominationSelected(id: Nomination['id']): boolean {
    return this.form.controls.nominationIds.value.includes(id);
  }

  protected toggleNomination(id: Nomination['id']): void {
    const control = this.form.controls.nominationIds;
    const selected = control.value;

    control.setValue(
      selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
    );
    control.markAsTouched();
  }

  protected submit(): void {
    const tournament = this.tournament();

    if (this.form.invalid || !tournament) {
      this.form.markAllAsTouched();
      return;
    }

    const { nominationIds, patronymic, surname, name, date_birth, gender, phone, club, city } =
      this.form.getRawValue();
    const { username, password } = this.form.getRawValue();

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.#userService
      .create({
        surname,
        name,
        patronymic: patronymic || null,
        date_birth,
        gender,
        phone,
        club,
        city,
        username,
        password,
        avatar_photo: '',
      })
      .pipe(
        switchMap(() => this.#authService.login({ username, password })),
        switchMap(() => this.#userService.getMe()),
        switchMap(({ id }) =>
          forkJoin(
            nominationIds.map((nominationId) =>
              this.#registrationService.registerUser({
                tournament_id: tournament.id,
                nomination_id: nominationId,
                user_id: id,
              }),
            ),
          ),
        ),
        take(1),
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: () =>
          this.#router.navigateByUrl(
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
