import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Search, X } from 'lucide-angular';

import { UiIconComponent } from '../ui-icon';

@Component({
  selector: 'lib-search',
  imports: [UiIconComponent],
  templateUrl: './ui-search.component.html',
  styleUrl: './ui-search.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiSearchComponent {
  readonly placeholder = input('Поиск');
  readonly ariaLabel = input<string | null>(null);
  readonly value = input('');
  readonly valueChange = output<string>();

  protected readonly SEARCH_ICON = Search;
  protected readonly CLEAR_ICON = X;

  protected onInput(event: Event): void {
    this.valueChange.emit((event.target as HTMLInputElement).value);
  }

  protected clear(): void {
    this.valueChange.emit('');
  }
}
