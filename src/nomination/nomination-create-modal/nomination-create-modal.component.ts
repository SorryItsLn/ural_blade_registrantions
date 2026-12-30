import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { form, required } from '@angular/forms/signals';
import { finalize, take } from 'rxjs';

import {
  CreateNominationRequest,
  Gender,
  NominationApiService,
  NominationName,
  PrefixNomination,
  getApiErrorMessage,
} from '@ural-sword/modules';
import {
  UiButtonComponent,
  UiCheckboxComponent,
  UiModalComponent,
  UiRadioGroupComponent,
  UiSelectComponent,
} from '@ural-sword/shared-ui';

import { GENDER_OPTIONS } from '../../registration/consts';
import {
  NOMINATION_CREATE_ERROR_FALLBACK,
  NOMINATION_NAME_OPTIONS,
  NOMINATION_PREFIX_OPTIONS,
  NOMINATION_PREFIX_PLACEHOLDER,
} from '../consts';

type NominationModel = { name: string; prefix: string; gender: Gender; mass: boolean };

const createEmptyNomination = (): NominationModel => ({
  name: '',
  prefix: '',
  gender: 'male',
  mass: false,
});

@Component({
  selector: 'app-nomination-create-modal',
  imports: [
    UiButtonComponent,
    UiCheckboxComponent,
    UiModalComponent,
    UiRadioGroupComponent,
    UiSelectComponent,
  ],
  templateUrl: './nomination-create-modal.component.html',
  styleUrl: './nomination-create-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NominationCreateModalComponent {
  readonly #nominationService = inject(NominationApiService);
  readonly #destroyRef = inject(DestroyRef);

  readonly created = output<void>();
  readonly closed = output<void>();

  readonly #model = signal<NominationModel>(createEmptyNomination());

  protected readonly GENDER_OPTIONS = GENDER_OPTIONS;
  protected readonly NAME_OPTIONS = NOMINATION_NAME_OPTIONS;
  protected readonly PREFIX_OPTIONS = NOMINATION_PREFIX_OPTIONS;
  protected readonly PREFIX_PLACEHOLDER = NOMINATION_PREFIX_PLACEHOLDER;
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly nominationForm = form(this.#model, (path) => {
    required(path.name, { message: 'Выберите название' });
  });

  protected close(): void {
    if (this.isSubmitting()) {
      return;
    }

    this.closed.emit();
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();

    if (this.isSubmitting()) {
      return;
    }

    const formState = this.nominationForm();

    if (formState.invalid()) {
      formState.markAsTouched();
      return;
    }

    const model = this.#model();
    const request: CreateNominationRequest = {
      name: model.name as NominationName,
      prefix: model.prefix ? (model.prefix as PrefixNomination) : null,
      gender: model.gender,
      mass: model.mass,
    };

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.#nominationService
      .create(request)
      .pipe(
        take(1),
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        next: () => this.created.emit(),
        error: (error: unknown) =>
          this.errorMessage.set(getApiErrorMessage(error, NOMINATION_CREATE_ERROR_FALLBACK)),
      });
  }
}
