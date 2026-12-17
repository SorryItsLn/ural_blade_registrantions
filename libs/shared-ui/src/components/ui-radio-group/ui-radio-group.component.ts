import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { type Field, FormField } from '@angular/forms/signals';

import { UiRadioOption } from './ui-radio-group.type';

@Component({
  selector: 'lib-radio-group',
  imports: [FormField],
  templateUrl: './ui-radio-group.component.html',
  styleUrl: './ui-radio-group.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiRadioGroupComponent {
  readonly field = input.required<Field<string>>();
  readonly legend = input.required<string>();
  readonly options = input.required<readonly UiRadioOption[]>();
  readonly variant = input<'plain' | 'chip'>('chip');
  readonly changed = output<void>();

  protected readonly fieldState = computed(() => this.field()());
}
