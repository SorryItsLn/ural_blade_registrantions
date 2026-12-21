import { ChangeDetectionStrategy, Component, HostListener, input, output } from '@angular/core';
import { X } from 'lucide-angular';

import { UiIconComponent } from '../ui-icon';

@Component({
  selector: 'lib-photo-viewer',
  imports: [UiIconComponent],
  templateUrl: './ui-photo-viewer.component.html',
  styleUrl: './ui-photo-viewer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiPhotoViewerComponent {
  readonly src = input.required<string>();
  readonly alt = input('');
  readonly closed = output<void>();

  protected readonly X_ICON = X;

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.closed.emit();
  }

  protected close(): void {
    this.closed.emit();
  }
}
