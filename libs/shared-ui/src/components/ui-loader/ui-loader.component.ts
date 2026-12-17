import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'lib-loader',
  templateUrl: './ui-loader.component.html',
  styleUrl: './ui-loader.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiLoaderComponent {}
