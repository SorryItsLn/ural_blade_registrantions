import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import type { Field } from '@angular/forms/signals';

import { UiInputType } from './ui-input.type';

@Component({
  selector: 'lib-input',
  imports: [FormField],
  templateUrl: './ui-input.component.html',
  styleUrl: './ui-input.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiInputComponent {
  readonly field = input.required<Field<string>>();
  readonly label = input.required<string>();
  readonly type = input<UiInputType>('text');
  readonly autocomplete = input<string>();

  protected readonly fieldState = computed(() => this.field()());
}
