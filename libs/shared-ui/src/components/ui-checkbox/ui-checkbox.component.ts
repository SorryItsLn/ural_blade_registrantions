import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { type Field, FormField } from '@angular/forms/signals';

@Component({
  selector: 'lib-checkbox',
  imports: [FormField],
  templateUrl: './ui-checkbox.component.html',
  styleUrl: './ui-checkbox.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiCheckboxComponent {
  readonly field = input.required<Field<boolean>>();
  readonly label = input('');
  readonly variant = input<'plain' | 'chip'>('plain');
  readonly changed = output<void>();

  protected readonly fieldState = computed(() => this.field()());
}
