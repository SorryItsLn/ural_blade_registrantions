import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormField, form, minLength, required, validate } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { finalize, take } from 'rxjs';

import {
  CreateTournamentRequest,
  TournamentApiService,
  getApiErrorMessage,
} from '@ural-sword/modules';

import { HOME_ROUTE } from '../../layout/consts';
import { TOURNAMENT_CREATE_ERROR_FALLBACK } from '../consts';

type TournamentCreateModel = {
  name: string;
  city: string;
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
  imports: [FormField, RouterLink],
  templateUrl: './tournament-create.component.html',
  styleUrl: './tournament-create.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TournamentCreateComponent {
  readonly #tournamentService = inject(TournamentApiService);
  readonly #destroyRef = inject(DestroyRef);

  readonly #model = signal<TournamentCreateModel>(createEmptyTournament());

  protected readonly HOME_ROUTE = HOME_ROUTE;
  protected readonly isSubmitting = signal(false);
  protected readonly isCreated = signal(false);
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
      date_start: model.date_start,
      date_finish: model.date_finish,
      time_start: this.#toApiTime(model.time_start),
      time_finish: this.#toApiTime(model.time_finish),
      date_start_registration: model.date_start_registration,
      date_finish_registration: model.date_finish_registration,
      contact_administrator: model.contact_administrator.trim(),
      nominations: [],
      users: [],
      teams: [],
      avatar_photo: '',
    };

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.#tournamentService
      .create(request)
      .pipe(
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
    this.#model.set(createEmptyTournament());
    this.tournamentForm().reset();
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
