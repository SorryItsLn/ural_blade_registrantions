import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { form, minLength, required, validate } from '@angular/forms/signals';
import { Observable, catchError, finalize, map, of, switchMap, take } from 'rxjs';

import {
  Nomination,
  NominationApiService,
  Tournament,
  TournamentApiService,
  UpdateTournamentRequest,
  getApiErrorMessage,
  getNominationLabel,
} from '@ural-sword/modules';
import {
  UiButtonComponent,
  UiInputComponent,
  UiLoaderComponent,
  UiModalComponent,
  UiPhotoUploadComponent,
  UiTextareaComponent,
} from '@ural-sword/shared-ui';

import { buildAvatarUrl } from '../../app/media-url';
import { GENDER_LABELS } from '../../registration/consts';
import {
  TOURNAMENT_DETAILS_ERROR_FALLBACK,
  TOURNAMENT_PHOTO_ERROR_FALLBACK,
  TOURNAMENT_UPDATE_ERROR_FALLBACK,
} from '../consts';

type TournamentEditModel = {
  name: string;
  city: string;
  description: string;
  date_start: string;
  date_finish: string;
  time_start: string;
  time_finish: string;
  date_start_registration: string;
  date_finish_registration: string;
  contact_administrator: string;
};

function toInputTime(value: string): string {
  return value.slice(0, 5);
}

function toApiTime(value: string): string {
  return value.length === 5 ? `${value}:00` : value;
}

function toEditModel(tournament: Tournament): TournamentEditModel {
  return {
    name: tournament.name,
    city: tournament.city,
    description: tournament.description ?? '',
    date_start: tournament.date_start,
    date_finish: tournament.date_finish,
    time_start: toInputTime(tournament.time_start),
    time_finish: toInputTime(tournament.time_finish),
    date_start_registration: tournament.date_start_registration,
    date_finish_registration: tournament.date_finish_registration,
    contact_administrator: tournament.contact_administrator,
  };
}

@Component({
  selector: 'app-tournament-edit-modal',
  imports: [
    UiButtonComponent,
    UiInputComponent,
    UiLoaderComponent,
    UiModalComponent,
    UiPhotoUploadComponent,
    UiTextareaComponent,
  ],
  templateUrl: './tournament-edit-modal.component.html',
  styleUrl: './tournament-edit-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TournamentEditModalComponent implements OnInit {
  readonly #tournamentService = inject(TournamentApiService);
  readonly #nominationService = inject(NominationApiService);
  readonly #destroyRef = inject(DestroyRef);

  readonly tournament = input.required<Tournament>();
  readonly updated = output<void>();
  readonly closed = output<void>();

  readonly #details = signal<Tournament | null>(null);
  readonly #currentTournament = computed(() => this.#details() ?? this.tournament());
  readonly #model = linkedSignal<TournamentEditModel>(() => toEditModel(this.#currentTournament()));
  readonly #photoFile = signal<File | null>(null);
  readonly #selectedPhotoPreview = signal<string | null>(null);
  readonly #selectedNominationIds = linkedSignal<string[]>(() =>
    this.#currentTournament().nominations.map((nomination) => nomination.id),
  );

  protected readonly GENDER_LABELS = GENDER_LABELS;
  protected readonly nominations = this.#nominationService.nominationsEntities;
  protected readonly inTournamentIds = computed(
    () => new Set(this.#currentTournament().nominations.map((nomination) => nomination.id)),
  );
  protected readonly isLoadingDetails = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly isSubmitting = signal(false);
  protected readonly isUploadingPhoto = signal(false);
  protected readonly photoPreview = computed(
    () => this.#selectedPhotoPreview() ?? buildAvatarUrl(this.#currentTournament().avatar_photo),
  );
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly tournamentForm = form(this.#model, (path) => {
    required(path.name, { message: 'Укажите название' });
    minLength(path.name, 3, { message: 'Минимум 3 символа' });

    required(path.city, { message: 'Укажите город' });

    required(path.date_start, { message: 'Укажите дату начала' });
    required(path.date_finish, { message: 'Укажите дату окончания' });
    required(path.time_start, { message: 'Укажите время начала' });
    required(path.time_finish, { message: 'Укажите время окончания' });

    required(path.date_start_registration, { message: 'Укажите начало регистрации' });
    required(path.date_finish_registration, { message: 'Укажите конец регистрации' });

    required(path.contact_administrator, { message: 'Укажите контакт администратора' });

    validate(path.date_finish, ({ value, valueOf }) => {
      const start = valueOf(path.date_start);
      return start && value() && value() < start ?
          { kind: 'dateRange', message: 'Дата окончания раньше даты начала' }
        : null;
    });

    validate(path.time_finish, ({ value, valueOf }) => {
      const startTime = valueOf(path.time_start);
      const startDate = valueOf(path.date_start);
      const finishDate = valueOf(path.date_finish);
      const sameDay = startDate && finishDate && startDate === finishDate;

      return sameDay && startTime && value() && value() <= startTime ?
          { kind: 'timeRange', message: 'Время окончания должно быть позже начала' }
        : null;
    });

    validate(path.date_finish_registration, ({ value, valueOf }) => {
      const registrationStart = valueOf(path.date_start_registration);
      const eventStart = valueOf(path.date_start);

      if (!value()) {
        return null;
      }

      if (registrationStart && value() < registrationStart) {
        return { kind: 'registrationRange', message: 'Конец регистрации раньше начала' };
      }

      if (eventStart && value() > eventStart) {
        return {
          kind: 'registrationAfterEvent',
          message: 'Регистрация должна закончиться не позже начала турнира',
        };
      }

      return null;
    });
  });

  constructor() {
    this.#destroyRef.onDestroy(() => {
      const preview = this.#selectedPhotoPreview();

      if (preview?.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
    });

    this.#nominationService
      .getAll()
      .pipe(
        catchError(() => of(null)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe();
  }

  ngOnInit(): void {
    this.#tournamentService
      .getByKey(this.tournament().id)
      .pipe(
        take(1),
        catchError((error: unknown) => {
          this.loadError.set(getApiErrorMessage(error, TOURNAMENT_DETAILS_ERROR_FALLBACK));
          return of(null);
        }),
        finalize(() => this.isLoadingDetails.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe((response) => {
        if (response?.tournament) {
          this.#details.set(response.tournament);
          return;
        }

        this.loadError.set(TOURNAMENT_DETAILS_ERROR_FALLBACK);
      });
  }

  protected close(): void {
    if (this.isSubmitting() || this.isUploadingPhoto()) {
      return;
    }

    this.closed.emit();
  }

  protected onPhotoSelected(file: File): void {
    const preview = this.#selectedPhotoPreview();

    if (preview?.startsWith('blob:')) {
      URL.revokeObjectURL(preview);
    }

    this.#selectedPhotoPreview.set(URL.createObjectURL(file));
    this.#photoFile.set(file);
    this.errorMessage.set(null);
  }

  protected isInTournament(id: string): boolean {
    return this.inTournamentIds().has(id);
  }

  protected isNominationSelected(id: string): boolean {
    return this.#selectedNominationIds().includes(id);
  }

  protected toggleNomination(id: string): void {
    if (this.isInTournament(id)) {
      return;
    }

    const selected = this.#selectedNominationIds();

    this.#selectedNominationIds.set(
      selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
    );
  }

  protected formatNomination(nomination: Nomination): string {
    return getNominationLabel(nomination);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();

    if (this.isSubmitting()) {
      return;
    }

    const formState = this.tournamentForm();

    if (formState.invalid()) {
      formState.markAsTouched();
      return;
    }

    const tournament = this.#currentTournament();
    const model = this.#model();
    const request: UpdateTournamentRequest = {
      name: model.name.trim(),
      city: model.city.trim(),
      description: model.description.trim(),
      date_start: model.date_start,
      date_finish: model.date_finish,
      time_start: toApiTime(model.time_start),
      time_finish: toApiTime(model.time_finish),
      date_start_registration: model.date_start_registration,
      date_finish_registration: model.date_finish_registration,
      contact_administrator: model.contact_administrator.trim(),
      nominations: this.#selectedNominationIds(),
    };

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.#saveTournament(tournament.id, request, this.#photoFile())
      .pipe(
        take(1),
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe((saved) => {
        if (saved) {
          this.updated.emit();
        }
      });
  }

  #saveTournament(
    tournamentId: Tournament['id'],
    request: UpdateTournamentRequest,
    photo: File | null,
  ): Observable<boolean> {
    return this.#tournamentService.update(tournamentId, request).pipe(
      switchMap(() => {
        if (!photo) {
          return of(true);
        }

        this.isUploadingPhoto.set(true);

        return this.#tournamentService.uploadPhoto(tournamentId, photo).pipe(
          map(() => true),
          catchError((error: unknown) => {
            this.errorMessage.set(getApiErrorMessage(error, TOURNAMENT_PHOTO_ERROR_FALLBACK));
            return of(false);
          }),
          finalize(() => this.isUploadingPhoto.set(false)),
        );
      }),
      catchError((error: unknown) => {
        this.errorMessage.set(getApiErrorMessage(error, TOURNAMENT_UPDATE_ERROR_FALLBACK));
        return of(false);
      }),
    );
  }
}
