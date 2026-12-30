import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { applyEach, form, minLength, required } from '@angular/forms/signals';
import { Observable, catchError, finalize, map, of, switchMap, take } from 'rxjs';

import {
  CreateTeamRequest,
  Fighter,
  Gender,
  NominationType,
  Support,
  Team,
  TeamApiService,
  getApiErrorMessage,
} from '@ural-sword/modules';
import {
  UiButtonComponent,
  UiCheckboxComponent,
  UiInputComponent,
  UiModalComponent,
  UiPhotoUploadComponent,
  UiRadioGroupComponent,
  UiSelectComponent,
} from '@ural-sword/shared-ui';

import { buildAvatarUrl } from '../../app/media-url';
import { GENDER_OPTIONS } from '../../registration/consts';
import {
  MY_TEAMS_CREATE_ERROR_FALLBACK,
  TEAM_CAPTAIN_ERROR,
  TEAM_NOMINATION_OPTIONS,
  TEAM_NOMINATION_TYPES,
  TEAM_PHOTO_ERROR_FALLBACK,
  TEAM_UPDATE_ERROR_FALLBACK,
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

const toFormModel = (team?: Team): TeamFormModel =>
  team ?
    {
      name: team.name,
      gender: team.gender,
      city: team.city ?? '',
      club: team.club ?? '',
      nomination_type: team.nomination_type,
      fighters: (team.fighters ?? []).map((fighter) => ({ ...fighter })),
      supports: (team.supports ?? []).map((support) => ({ ...support })),
    }
  : createEmptyTeam();

@Component({
  selector: 'app-team-form-modal',
  imports: [
    UiButtonComponent,
    UiCheckboxComponent,
    UiInputComponent,
    UiModalComponent,
    UiPhotoUploadComponent,
    UiRadioGroupComponent,
    UiSelectComponent,
  ],
  templateUrl: './team-form-modal.component.html',
  styleUrl: './team-form-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamFormModalComponent {
  readonly #teamService = inject(TeamApiService);
  readonly #destroyRef = inject(DestroyRef);

  readonly team = input<Team>();
  readonly created = output<void>();
  readonly updated = output<void>();
  readonly closed = output<void>();

  readonly #model = linkedSignal<TeamFormModel>(() => toFormModel(this.team()));
  readonly #photoFile = signal<File | null>(null);
  readonly #selectedPhotoPreview = signal<string | null>(null);

  protected readonly GENDER_OPTIONS = GENDER_OPTIONS;
  protected readonly NOMINATION_OPTIONS = TEAM_NOMINATION_OPTIONS;
  protected readonly CAPTAIN_ERROR = TEAM_CAPTAIN_ERROR;
  protected readonly isEdit = computed(() => !!this.team());
  protected readonly title = computed(() =>
    this.isEdit() ? 'Редактировать команду' : 'Новая команда',
  );
  protected readonly captainsCount = computed(
    () => this.#model().fighters.filter((fighter) => fighter.is_captain).length,
  );
  protected readonly fightersCountError = computed(() =>
    getFightersCountError(this.#model().nomination_type, this.#model().fighters.length),
  );
  protected readonly isSubmitting = signal(false);
  protected readonly isUploadingPhoto = signal(false);
  protected readonly photoPreview = computed(
    () => this.#selectedPhotoPreview() ?? buildAvatarUrl(this.team()?.avatar_photo),
  );
  protected readonly submitLabel = computed(() => {
    if (this.isSubmitting()) {
      return this.isEdit() ? 'Сохраняем…' : 'Создаём…';
    }

    return this.isEdit() ? 'Сохранить' : 'Создать команду';
  });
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
      const preview = this.#selectedPhotoPreview();

      if (preview?.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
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

  #saveTeam(
    teamId: Team['id'],
    request: CreateTeamRequest,
    photo: File | null,
  ): Observable<boolean> {
    return this.#teamService.update(teamId, request).pipe(
      switchMap(() => {
        if (!photo) {
          return of(true);
        }

        this.isUploadingPhoto.set(true);

        return this.#teamService.uploadPhoto(teamId, photo).pipe(
          map(() => true),
          catchError((error: unknown) => {
            this.errorMessage.set(getApiErrorMessage(error, TEAM_PHOTO_ERROR_FALLBACK));
            return of(false);
          }),
          finalize(() => this.isUploadingPhoto.set(false)),
        );
      }),
      catchError((error: unknown) => {
        this.errorMessage.set(getApiErrorMessage(error, TEAM_UPDATE_ERROR_FALLBACK));
        return of(false);
      }),
    );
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

    const team = this.team();
    const isEdit = !!team;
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
    const save$: Observable<boolean> =
      team ?
        this.#saveTeam(team.id, request, photo)
      : (photo ?
          this.#teamService.createWithPhoto(request, photo)
        : this.#teamService.create(request)
        ).pipe(
          map(() => true),
          catchError((error: unknown) => {
            this.errorMessage.set(getApiErrorMessage(error, MY_TEAMS_CREATE_ERROR_FALLBACK));
            return of(false);
          }),
        );

    save$
      .pipe(
        take(1),
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe((saved) => {
        if (!saved) {
          return;
        }

        if (isEdit) {
          this.updated.emit();
          return;
        }

        this.created.emit();
      });
  }
}
