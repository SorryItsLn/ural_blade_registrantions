import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LANDING_URL } from '../../layout/consts';

@Component({
  selector: 'app-registration-success',
  imports: [],
  templateUrl: './registration-success.component.html',
  styleUrl: './registration-success.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrationSuccessComponent {
  protected readonly LANDING_URL = LANDING_URL;
}
