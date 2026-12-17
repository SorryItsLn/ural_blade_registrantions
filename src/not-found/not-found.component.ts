import { ChangeDetectionStrategy, Component } from '@angular/core';

import { UiButtonComponent } from '@ural-sword/shared-ui';

import { HOME_ROUTE } from '../layout/consts';

@Component({
  selector: 'app-not-found',
  imports: [UiButtonComponent],
  templateUrl: './not-found.component.html',
  styleUrl: './not-found.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundComponent {
  protected readonly HOME_ROUTE = HOME_ROUTE;
}
