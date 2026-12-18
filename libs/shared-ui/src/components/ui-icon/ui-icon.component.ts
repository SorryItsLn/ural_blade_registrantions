import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideAngularModule, type LucideIconData } from 'lucide-angular';

@Component({
  selector: 'lib-icon',
  imports: [LucideAngularModule],
  templateUrl: './ui-icon.component.html',
  styleUrl: './ui-icon.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiIconComponent {
  readonly icon = input.required<LucideIconData>();
  readonly size = input(18);
  readonly strokeWidth = input(2);
}
