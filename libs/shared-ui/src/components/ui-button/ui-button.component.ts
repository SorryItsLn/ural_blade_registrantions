import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type Params, RouterLink } from '@angular/router';

import { UiButtonSize, UiButtonType, UiButtonVariant } from './ui-button.type';

@Component({
  selector: 'lib-button',
  imports: [NgTemplateOutlet, RouterLink],
  templateUrl: './ui-button.component.html',
  styleUrl: './ui-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.ui-button_full]': 'fullWidth()' },
})
export class UiButtonComponent {
  readonly variant = input<UiButtonVariant>('primary');
  readonly size = input<UiButtonSize>('md');
  readonly type = input<UiButtonType>('button');
  readonly disabled = input(false);
  readonly fullWidth = input(false);
  readonly link = input<string | readonly unknown[] | null>(null);
  readonly queryParams = input<Params | null>(null);
  readonly ariaLabel = input<string | null>(null);
}
