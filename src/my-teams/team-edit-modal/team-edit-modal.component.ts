import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  HostListener,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormField, applyEach, form, minLength, required } from '@angular/forms/signals';
import { finalize, take } from 'rxjs';

import {
  Fighter,
  Gender,
  Support,
  Team,
  TeamApiService,
  UpdateTeamRequest,
  getApiErrorMessage,
} from '@ural-sword/modules';
import { UiInputComponent } from '@ural-sword/shared-ui';

import { GENDERS, GENDER_LABELS } from '../../registration/consts';
import { TEAM_CAPTAIN_ERROR, TEAM_NOMINATION_TYPES, TEAM_UPDATE_ERROR_FALLBACK } from '../consts';
import { getFightersCountError } from '../utils';

type TeamFormModel = {
  name: string;
  gender: Gender;
  nomination_type: string;
  fighters: Fighter[];
  supports: Support[];
};

const createEmptyFighter = (): Fighter => ({
  full_name: '',
  city: '',
  club: '',
  number: '',
  birth_date: '',
  is_captain: false,
});

const createEmptySupport = (): Support => ({
  full_name: '',
  city: '',
  birth_date: '',
  job_title: '',
});

const toEditModel = (team: Team): TeamFormModel => ({
  name: team.name,
  gender: team.gender,
  nomination_type: team.nomination_type,
  fighters: (team.fighters ?? []).map((fighter) => ({ ...fighter })),
  supports: (team.supports ?? []).map((support) => ({ ...support })),
});

@Component({
  selector: 'app-team-edit-modal',
  imports: [FormField, UiInputComponent],
  templateUrl: './team-edit-modal.component.html',
  styleUrl: './team-edit-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamEditModalComponent {
  readonly #teamService = inject(TeamApiService);
  readonly #destroyRef = inject(DestroyRef);

  readonly team = input.required<Team>();
  readonly updated = output<void>();
  readonly closed = output<void>();

  readonly #model = linkedSignal<TeamFormModel>(() => toEditModel(this.team()));

  protected readonly GENDERS = GENDERS;
  protected readonly GENDER_LABELS = GENDER_LABELS;
  protected readonly NOMINATION_TYPES = TEAM_NOMINATION_TYPES;
  protected readonly CAPTAIN_ERROR = TEAM_CAPTAIN_ERROR;
  protected readonly captainsCount = computed(
    () => this.#model().fighters.filter((fighter) => fighter.is_captain).length,
  );
  protected readonly fightersCountError = computed(() =>
    getFightersCountError(this.#model().nomination_type, this.#model().fighters.length),
  );
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly teamForm = form(this.#model, (path) => {
    required(path.name, { message: 'Укажите название команды' });
    minLength(path.name, 3, { message: 'Минимум 3 символа' });
    required(path.gender, { message: 'Укажите пол' });
    required(path.nomination_type, { message: 'Выберите тип команды' });

    applyEach(path.fighters, (fighter) => {
      required(fighter.full_name, { message: 'Укажите ФИО' });
      required(fighter.city, { message: 'Укажите город' });
      required(fighter.club, { message: 'Укажите клуб' });
      required(fighter.number, { message: 'Укажите номер' });
      required(fighter.birth_date, { message: 'Укажите дату рождения' });
    });

    applyEach(path.supports, (support) => {
      required(support.full_name, { message: 'Укажите ФИО' });
      required(support.city, { message: 'Укажите город' });
      required(support.birth_date, { message: 'Укажите дату рождения' });
      required(support.job_title, { message: 'Укажите должность' });
    });
  });

  protected close(): void {
    if (this.isSubmitting()) {
      return;
    }

    this.closed.emit();
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  protected onBackdropEscape(event: Event): void {
    event.stopPropagation();
    this.close();
  }

  @HostListener('document:keydown.escape', ['$event'])
  protected onDocumentEscape(event: Event): void {
    if (event.defaultPrevented) {
      return;
    }

    this.close();
  }

  protected onTeamChange(): void {
    this.errorMessage.set(null);
  }

  protected addFighter(): void {
    this.onTeamChange();
    this.#model.update((model) => ({
      ...model,
      fighters: [...model.fighters, createEmptyFighter()],
    }));
  }

  protected removeFighter(index: number): void {
    this.onTeamChange();
    this.#model.update((model) => ({
      ...model,
      fighters: model.fighters.filter((_, fighterIndex) => fighterIndex !== index),
    }));
  }

  protected addSupport(): void {
    this.onTeamChange();
    this.#model.update((model) => ({
      ...model,
      supports: [...model.supports, createEmptySupport()],
    }));
  }

  protected removeSupport(index: number): void {
    this.onTeamChange();
    this.#model.update((model) => ({
      ...model,
      supports: model.supports.filter((_, supportIndex) => supportIndex !== index),
    }));
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();

    if (this.isSubmitting()) {
      return;
    }

    const formState = this.teamForm();

    if (formState.invalid()) {
      formState.markAsTouched();
      return;
    }

    const fightersCountError = this.fightersCountError();

    if (fightersCountError) {
      this.errorMessage.set(fightersCountError);
      return;
    }

    if (this.captainsCount() > 1) {
      this.errorMessage.set(this.CAPTAIN_ERROR);
      return;
    }

    const team = this.team();
    const model = this.#model();
    const request: UpdateTeamRequest = {
      name: model.name.trim(),
      gender: model.gender,
      nomination_type: model.nomination_type,
      avatar_photo: team.avatar_photo,
      fighters: model.fighters.map((fighter) => ({
        ...fighter,
        full_name: fighter.full_name.trim(),
        city: fighter.city.trim(),
        club: fighter.club.trim(),
        number: fighter.number.trim(),
      })),
      supports: model.supports.map((support) => ({
        ...support,
        full_name: support.full_name.trim(),
        city: support.city.trim(),
        job_title: support.job_title.trim(),
      })),
    };

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.#teamService
      .update(team.id, request)
      .pipe(
        take(1),
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: () => this.updated.emit(),
        error: (error: unknown) =>
          this.errorMessage.set(getApiErrorMessage(error, TEAM_UPDATE_ERROR_FALLBACK)),
      });
  }
}
