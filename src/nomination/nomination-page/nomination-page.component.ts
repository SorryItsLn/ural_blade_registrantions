import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, take } from 'rxjs';

import {
  Nomination,
  NominationApiService,
  getApiErrorMessage,
  getNominationLabel,
} from '@ural-sword/modules';
import { UiButtonComponent, UiLoaderComponent } from '@ural-sword/shared-ui';

import { GENDER_LABELS } from '../../registration/consts';
import { NOMINATION_LOAD_ERROR_FALLBACK } from '../consts';
import { NominationCreateModalComponent } from '../nomination-create-modal';

@Component({
  selector: 'app-nomination-page',
  imports: [NominationCreateModalComponent, UiButtonComponent, UiLoaderComponent],
  templateUrl: './nomination-page.component.html',
  styleUrl: './nomination-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NominationPageComponent {
  readonly #nominationService = inject(NominationApiService);
  readonly #destroyRef = inject(DestroyRef);

  protected readonly GENDER_LABELS = GENDER_LABELS;
  protected readonly nominations = this.#nominationService.nominationsEntities;
  protected readonly nominationGroups = computed(() => {
    const nominations = this.nominations();

    return [
      { title: 'Одиночные', nominations: nominations.filter((nomination) => !nomination.mass) },
      {
        title: 'Массовые',
        nominations: nominations.filter((nomination) => nomination.mass === true),
      },
    ].filter((group) => group.nominations.length);
  });
  protected readonly isLoading = signal(true);
  protected readonly isCreateOpen = signal(false);
  protected readonly loadErrorMessage = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  constructor() {
    this.#loadNominations();
  }

  protected openCreate(): void {
    this.successMessage.set(null);
    this.isCreateOpen.set(true);
  }

  protected closeCreate(): void {
    this.isCreateOpen.set(false);
  }

  protected onCreated(): void {
    this.isCreateOpen.set(false);
    this.successMessage.set('Номинация создана');
    this.#loadNominations();
  }

  protected formatNomination(nomination: Nomination): string {
    return getNominationLabel(nomination);
  }

  #loadNominations(): void {
    this.isLoading.set(true);
    this.loadErrorMessage.set(null);

    this.#nominationService
      .getAll()
      .pipe(
        take(1),
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        error: (error: unknown) =>
          this.loadErrorMessage.set(getApiErrorMessage(error, NOMINATION_LOAD_ERROR_FALLBACK)),
      });
  }
}
