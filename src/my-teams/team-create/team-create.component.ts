import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { applyEach, form, minLength, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { finalize, take } from 'rxjs';

import {
  CreateTeamRequest,
  Fighter,
  Gender,
  NominationType,
  Support,
  TeamApiService,
  getApiErrorMessage,
} from '@ural-sword/modules';
import {
  UiButtonComponent,
  UiCheckboxComponent,
  UiInputComponent,
  UiPhotoUploadComponent,
  UiRadioGroupComponent,
  UiSelectComponent,
} from '@ural-sword/shared-ui';

import { GENDER_OPTIONS } from '../../registration/consts';
import {
  MY_TEAMS_BASE,
  MY_TEAMS_CREATE_ERROR_FALLBACK,
  TEAM_CAPTAIN_ERROR,
  TEAM_NOMINATION_OPTIONS,
  TEAM_NOMINATION_TYPES,
} from '../consts';
import { getFightersCountError } from '../utils';

type TeamFormModel = {
  name: string;
  gender: Gender;
  city: string;
  club: string;
  nomination_type: NominationType;
  fighters: Fighter[];
  supports: Support[];
};

const createEmptyFighter = (isCaptain = false): Fighter => ({
  full_name: '',
  city: '',
  club: '',
  number: '',
  birth_date: '',
  is_captain: isCaptain,
});

const createEmptySupport = (): Support => ({
  full_name: '',
  city: '',
  birth_date: '',
  job_title: '',
});

const createEmptyTeam = (): TeamFormModel => ({
  name: '',
  gender: 'male',
  city: '',
  club: '',
  nomination_type: TEAM_NOMINATION_TYPES[1],
  fighters: [createEmptyFighter(true)],
  supports: [],
});

@Component({
  selector: 'app-team-create',
  imports: [
    UiButtonComponent,
    UiCheckboxComponent,
    UiInputComponent,
    UiPhotoUploadComponent,
    UiRadioGroupComponent,
    UiSelectComponent,
  ],
  templateUrl: './team-create.component.html',
  styleUrl: './team-create.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamCreateComponent {
  readonly #teamService = inject(TeamApiService);
  readonly #router = inject(Router);
  readonly #destroyRef = inject(DestroyRef);

  readonly #model = signal<TeamFormModel>(createEmptyTeam());
  readonly #photoFile = signal<File | null>(null);

  protected readonly MY_TEAMS_URL = `/${MY_TEAMS_BASE}`;
  protected readonly GENDER_OPTIONS = GENDER_OPTIONS;
  protected readonly NOMINATION_OPTIONS = TEAM_NOMINATION_OPTIONS;
  protected readonly CAPTAIN_ERROR = TEAM_CAPTAIN_ERROR;
  protected readonly fightersCount = computed(() => this.#model().fighters.length);
  protected readonly captainsCount = computed(
    () => this.#model().fighters.filter((fighter) => fighter.is_captain).length,
  );
  protected readonly fightersCountError = computed(() =>
    getFightersCountError(this.#model().nomination_type, this.#model().fighters.length),
  );
  protected readonly isSubmitting = signal(false);
  protected readonly photoPreview = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly teamForm = form(this.#model, (path) => {
    required(path.name, { message: 'Укажите название команды' });
    minLength(path.name, 3, { message: 'Минимум 3 символа' });
    required(path.gender, { message: 'Укажите пол' });
    required(path.city, { message: 'Укажите город' });
    required(path.club, { message: 'Укажите клуб' });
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

  constructor() {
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
    if (this.#model().fighters.length <= 1) {
      return;
    }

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

    if (this.captainsCount() !== 1) {
      this.errorMessage.set(this.CAPTAIN_ERROR);
      return;
    }

    const model = this.#model();
    const request: CreateTeamRequest = {
      name: model.name.trim(),
      gender: model.gender,
      city: model.city.trim(),
      club: model.club.trim(),
      nomination_type: model.nomination_type,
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

    const photo = this.#photoFile();
    const request$ =
      photo ? this.#teamService.createWithPhoto(request, photo) : this.#teamService.create(request);

    request$
      .pipe(
        take(1),
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: () => void this.#router.navigateByUrl(this.MY_TEAMS_URL),
        error: (error: unknown) =>
          this.errorMessage.set(getApiErrorMessage(error, MY_TEAMS_CREATE_ERROR_FALLBACK)),
      });
  }
}
