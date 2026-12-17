import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { type Field, FormField } from '@angular/forms/signals';

import { UiSelectOption } from './ui-select.type';

@Component({
  selector: 'lib-select',
  imports: [FormField],
  templateUrl: './ui-select.component.html',
  styleUrl: './ui-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiSelectComponent {
  readonly field = input<Field<string> | null>(null);
  readonly label = input.required<string>();
  readonly options = input.required<readonly UiSelectOption[]>();
  readonly value = input('');
  readonly placeholder = input<string | null>(null);
  readonly valueChange = output<string>();

  protected readonly fieldState = computed(() => {
    const field = this.field();

    return field ? field() : null;
  });

  protected onValueChange(event: Event): void {
    this.valueChange.emit((event.target as HTMLSelectElement).value);
  }
}
