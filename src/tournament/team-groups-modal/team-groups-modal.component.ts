import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { form, validate } from '@angular/forms/signals';
import { finalize, take } from 'rxjs';

import {
  CreateTeamGroupsResponse,
  TeamGroupApiService,
  getApiErrorMessage,
} from '@ural-sword/modules';
import { UiButtonComponent, UiInputComponent, UiModalComponent } from '@ural-sword/shared-ui';

import { TEAM_GROUPS_DOWNLOAD_ERROR_FALLBACK, TEAM_GROUPS_ERROR_FALLBACK } from '../consts';

type TeamGroupsModel = { n_groups: string; seed: string };

export type TeamGroupsNomination = { name: string; label: string };

const createEmptyModel = (): TeamGroupsModel => ({ n_groups: '2', seed: '0' });

@Component({
  selector: 'app-team-groups-modal',
  imports: [UiButtonComponent, UiInputComponent, UiModalComponent],
  templateUrl: './team-groups-modal.component.html',
  styleUrl: './team-groups-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamGroupsModalComponent {
  readonly #teamGroupService = inject(TeamGroupApiService);
  readonly #destroyRef = inject(DestroyRef);

  readonly tournamentId = input.required<string>();
  readonly nomination = input.required<TeamGroupsNomination>();
  readonly closed = output<void>();

  readonly #model = signal<TeamGroupsModel>(createEmptyModel());

  protected readonly title = computed(() => `Подгруппы: ${this.nomination().label}`);
  protected readonly isSubmitting = signal(false);
  protected readonly isDownloading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly result = signal<CreateTeamGroupsResponse | null>(null);
  protected readonly teamGroupsForm = form(this.#model, (path) => {
    validate(path.n_groups, ({ value }) => {
      const raw = value().trim();

      if (!raw) {
        return { kind: 'required', message: 'Укажите количество подгрупп' };
      }

      const count = Number(raw);

      return Number.isInteger(count) && count > 0 ?
          null
        : { kind: 'invalid', message: 'Нужно целое число больше 0' };
    });

    validate(path.seed, ({ value }) => {
      const raw = value().trim();

      if (!raw) {
        return { kind: 'required', message: 'Укажите seed' };
      }

      return Number.isInteger(Number(raw)) ? null : (
          { kind: 'invalid', message: 'Seed должен быть целым числом' }
        );
    });
  });

  protected close(): void {
    if (this.isSubmitting() || this.isDownloading()) {
      return;
    }

    this.closed.emit();
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();

    if (this.isSubmitting()) {
      return;
    }

    const formState = this.teamGroupsForm();

    if (formState.invalid()) {
      formState.markAsTouched();
      return;
    }

    const model = this.#model();

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.result.set(null);

    this.#teamGroupService
      .createGroups({
        tournament_id: this.tournamentId(),
        nomination: this.nomination().name,
        n_groups: Number(model.n_groups),
        seed: Number(model.seed),
      })
      .pipe(
        take(1),
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: (response) => this.result.set(response),
        error: (error: unknown) =>
          this.errorMessage.set(getApiErrorMessage(error, TEAM_GROUPS_ERROR_FALLBACK)),
      });
  }

  protected download(): void {
    const result = this.result();

    if (!result?.file_path || this.isDownloading()) {
      return;
    }

    this.isDownloading.set(true);
    this.errorMessage.set(null);

    this.#teamGroupService
      .downloadGroups({ file_path: result.file_path })
      .pipe(
        take(1),
        finalize(() => this.isDownloading.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: (blob) => this.#saveFile(blob, result.file_path),
        error: (error: unknown) =>
          this.errorMessage.set(getApiErrorMessage(error, TEAM_GROUPS_DOWNLOAD_ERROR_FALLBACK)),
      });
  }

  #saveFile(blob: Blob, filePath: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = this.#fileName(filePath);
    link.click();
    URL.revokeObjectURL(url);
  }

  #fileName(filePath: string): string {
    const name = filePath.split(/[\\/]/).pop()?.split(/[?#]/)[0];

    return name || 'team_groups.xlsx';
  }
}
