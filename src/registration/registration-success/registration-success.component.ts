import { ChangeDetectionStrategy, Component } from '@angular/core';

import { UiButtonComponent } from '@ural-sword/shared-ui';

import { MY_TOURNAMENTS_BASE } from '../../my-tournaments/consts';

@Component({
  selector: 'app-registration-success',
  imports: [UiButtonComponent],
  templateUrl: './registration-success.component.html',
  styleUrl: './registration-success.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrationSuccessComponent {
  protected readonly MY_TOURNAMENTS_URL = `/${MY_TOURNAMENTS_BASE}`;
}
