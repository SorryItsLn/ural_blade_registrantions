import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MY_TOURNAMENTS_BASE } from '../../my-tournaments/consts';

@Component({
  selector: 'app-registration-success',
  imports: [RouterLink],
  templateUrl: './registration-success.component.html',
  styleUrl: './registration-success.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrationSuccessComponent {
  protected readonly MY_TOURNAMENTS_URL = `/${MY_TOURNAMENTS_BASE}`;
}
