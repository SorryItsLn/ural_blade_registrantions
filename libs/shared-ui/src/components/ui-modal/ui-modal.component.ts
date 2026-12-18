import { ChangeDetectionStrategy, Component, HostListener, input, output } from '@angular/core';
import { X } from 'lucide-angular';

import { UiIconComponent } from '../ui-icon';
import { UiIconButtonComponent } from '../ui-icon-button';

let nextModalId = 0;

@Component({
  selector: 'lib-modal',
  imports: [UiIconButtonComponent, UiIconComponent],
  templateUrl: './ui-modal.component.html',
  styleUrl: './ui-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiModalComponent {
  readonly title = input.required<string>();
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly closed = output<void>();

  protected readonly titleId = `ui-modal-title-${++nextModalId}`;
  protected readonly X_ICON = X;

  protected close(): void {
    this.closed.emit();
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  protected onDocumentEscape(event: Event): void {
    if (event.defaultPrevented) {
      return;
    }

    this.close();
  }
}
