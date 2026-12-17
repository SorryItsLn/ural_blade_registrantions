import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { type Field, FormField } from '@angular/forms/signals';

@Component({
  selector: 'lib-textarea',
  imports: [FormField],
  templateUrl: './ui-textarea.component.html',
  styleUrl: './ui-textarea.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiTextareaComponent {
  readonly field = input.required<Field<string>>();
  readonly label = input.required<string>();
  readonly rows = input(4);

  protected readonly fieldState = computed(() => this.field()());
}
