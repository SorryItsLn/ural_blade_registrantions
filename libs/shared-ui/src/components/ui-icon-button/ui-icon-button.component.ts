import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'lib-icon-button',
  templateUrl: './ui-icon-button.component.html',
  styleUrl: './ui-icon-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiIconButtonComponent {
  readonly ariaLabel = input.required<string>();
  readonly variant = input<'ghost' | 'outlined'>('ghost');
}
