import { ChangeDetectionStrategy, Component } from '@angular/core';

import { MainLayoutComponent } from '../layout';

@Component({
  selector: 'app-root',
  imports: [MainLayoutComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
