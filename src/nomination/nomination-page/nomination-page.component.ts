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

import { NominationApiService, getApiErrorMessage } from '@ural-sword/modules';
import type { Gender, PrefixNomination } from '@ural-sword/modules';
import { UiButtonComponent, UiLoaderComponent } from '@ural-sword/shared-ui';

import { GENDER_LABELS, GENDER_OPTIONS } from '../../registration/consts';
import { NOMINATION_LOAD_ERROR_FALLBACK, NOMINATION_PREFIX_OPTIONS } from '../consts';
import { NominationCreateModalComponent } from '../nomination-create-modal';

type NominationPrefixFilter = PrefixNomination | 'all' | 'none';
type NominationGenderFilter = Gender | 'all';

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
  protected readonly PREFIX_FILTER_OPTIONS: readonly {
    value: NominationPrefixFilter;
    label: string;
  }[] = [
    { value: 'all', label: 'Все' },
    ...NOMINATION_PREFIX_OPTIONS,
    { value: 'none', label: 'Без префикса' },
  ];
  protected readonly GENDER_FILTER_OPTIONS: readonly {
    value: NominationGenderFilter;
    label: string;
  }[] = [{ value: 'all', label: 'Все' }, ...GENDER_OPTIONS];
  protected readonly nominations = this.#nominationService.nominationsEntities;
  protected readonly selectedPrefix = signal<NominationPrefixFilter>('all');
  protected readonly selectedGender = signal<NominationGenderFilter>('all');
  protected readonly nominationGroups = computed(() => {
    const prefix = this.selectedPrefix();
    const gender = this.selectedGender();
    const nominations = this.nominations().filter((nomination) => {
      const matchesPrefix =
        prefix === 'all' || (prefix === 'none' ? !nomination.prefix : nomination.prefix === prefix);
      const matchesGender = gender === 'all' || nomination.gender === gender;

      return matchesPrefix && matchesGender;
    });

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

  protected selectPrefix(value: NominationPrefixFilter): void {
    this.selectedPrefix.set(value);
  }

  protected selectGender(value: NominationGenderFilter): void {
    this.selectedGender.set(value);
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
