import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'lib-avatar',
  templateUrl: './ui-avatar.component.html',
  styleUrl: './ui-avatar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiAvatarComponent {
  readonly src = input<string | null>();
  readonly name = input('');
  readonly alt = input('');
  readonly size = input<'sm' | 'md' | 'lg'>('sm');

  protected readonly imageSrc = computed(() => {
    const src = this.src();

    return src && src !== 'string' ? src : null;
  });

  protected readonly initials = computed(() =>
    this.name()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase(),
  );
}
