import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { UiAvatarComponent } from '../ui-avatar';
import { UiButtonComponent } from '../ui-button';

@Component({
  selector: 'lib-photo-upload',
  imports: [UiAvatarComponent, UiButtonComponent],
  templateUrl: './ui-photo-upload.component.html',
  styleUrl: './ui-photo-upload.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiPhotoUploadComponent {
  readonly src = input<string | null>();
  readonly name = input('');
  readonly alt = input('Фото');
  readonly disabled = input(false);
  readonly uploading = input(false);
  readonly fileSelected = output<File>();

  protected onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    input.value = '';

    if (file) {
      this.fileSelected.emit(file);
    }
  }
}
