import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { UiBadgeTone } from './ui-badge.type';

@Component({
  selector: 'lib-badge',
  templateUrl: './ui-badge.component.html',
  styleUrl: './ui-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiBadgeComponent {
  readonly tone = input<UiBadgeTone>('coral');
}
