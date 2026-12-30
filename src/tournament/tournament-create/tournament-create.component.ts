import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { form, minLength, required, validate } from '@angular/forms/signals';
import { Observable, catchError, combineLatest, finalize, of, switchMap, take } from 'rxjs';

import {
  CreateTournamentRequest,
  Nomination,
  NominationApiService,
  TournamentApiService,
  getApiErrorMessage,
  getNominationLabel,
} from '@ural-sword/modules';
import {
  UiButtonComponent,
  UiInputComponent,
  UiPhotoUploadComponent,
  UiTextareaComponent,
} from '@ural-sword/shared-ui';

import { HOME_ROUTE } from '../../layout/consts';
import { GENDER_LABELS } from '../../registration/consts';
import { TOURNAMENT_CREATE_ERROR_FALLBACK } from '../consts';

type TournamentCreateModel = {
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

const createEmptyTournament = (): TournamentCreateModel => ({
  name: '',
  city: '',
  description: '',
  date_start: '',
  date_finish: '',
  time_start: '',
  time_finish: '',
  date_start_registration: '',
  date_finish_registration: '',
  contact_administrator: '',
});

@Component({
  selector: 'app-tournament-create',
  imports: [UiButtonComponent, UiInputComponent, UiPhotoUploadComponent, UiTextareaComponent],
  templateUrl: './tournament-create.component.html',
  styleUrl: './tournament-create.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TournamentCreateComponent {
  readonly #tournamentService = inject(TournamentApiService);
  readonly #nominationService = inject(NominationApiService);
  readonly #destroyRef = inject(DestroyRef);

  readonly #model = signal<TournamentCreateModel>(createEmptyTournament());
  readonly #photoFile = signal<File | null>(null);

  protected readonly HOME_ROUTE = HOME_ROUTE;
  protected readonly GENDER_LABELS = GENDER_LABELS;
  protected readonly nominations = computed(() =>
    this.#nominationService.nominationsEntities().filter((nomination) => nomination.prefix),
  );
  protected readonly isSubmitting = signal(false);
  protected readonly isUploadingPhoto = signal(false);
  protected readonly photoPreview = signal<string | null>(null);
  protected readonly isCreated = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly selectedNominationIds = signal<string[]>([]);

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
    this.#nominationService
      .getAll()
      .pipe(
        catchError(() => of(null)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe();

    this.#destroyRef.onDestroy(() => {
      const preview = this.photoPreview();

      if (preview?.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
    });
  }

  protected onPhotoSelected(file: File): void {
    const preview = this.photoPreview();

    if (preview?.startsWith('blob:')) {
      URL.revokeObjectURL(preview);
    }

    this.photoPreview.set(URL.createObjectURL(file));
    this.#photoFile.set(file);
    this.errorMessage.set(null);
  }

  protected isNominationSelected(id: string): boolean {
    return this.selectedNominationIds().includes(id);
  }

  protected toggleNomination(id: string): void {
    const selected = this.selectedNominationIds();

    this.selectedNominationIds.set(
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

    const model = this.#model();
    const request: CreateTournamentRequest = {
      name: model.name.trim(),
      city: model.city.trim(),
      description: model.description.trim(),
      date_start: model.date_start,
      date_finish: model.date_finish,
      time_start: this.#toApiTime(model.time_start),
      time_finish: this.#toApiTime(model.time_finish),
      date_start_registration: model.date_start_registration,
      date_finish_registration: model.date_finish_registration,
      contact_administrator: model.contact_administrator.trim(),
    };

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.#tournamentService
      .create(request)
      .pipe(
        switchMap((response) => {
          const addNomination$ = this.selectedNominationIds().map((nominationId) =>
            this.#tournamentService.addNomination({
              tournament_id: response.key,
              nomination_id: nominationId,
            }),
          );
          const nominationRequests$: Observable<unknown> =
            addNomination$.length ? combineLatest(addNomination$) : of(null);

          return nominationRequests$.pipe(
            switchMap(() => {
              const photo = this.#photoFile();

              if (!photo) {
                return of(null);
              }

              this.isUploadingPhoto.set(true);

              return this.#tournamentService
                .uploadPhoto(response.key, photo)
                .pipe(finalize(() => this.isUploadingPhoto.set(false)));
            }),
          );
        }),
        take(1),
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: () => this.isCreated.set(true),
        error: (error: unknown) =>
          this.errorMessage.set(getApiErrorMessage(error, TOURNAMENT_CREATE_ERROR_FALLBACK)),
      });
  }

  protected resetForm(): void {
    const preview = this.photoPreview();

    if (preview?.startsWith('blob:')) {
      URL.revokeObjectURL(preview);
    }

    this.photoPreview.set(null);
    this.#photoFile.set(null);
    this.isUploadingPhoto.set(false);
    this.#model.set(createEmptyTournament());
    this.tournamentForm().reset();
    this.selectedNominationIds.set([]);
    this.errorMessage.set(null);
  }

  protected createAnother(): void {
    this.resetForm();
    this.isCreated.set(false);
  }

  #toApiTime(value: string): string {
    return value.length === 5 ? `${value}:00` : value;
  }
}
