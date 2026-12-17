import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';

import { RegistrationApiService } from '@ural-sword/modules';
import { UiLoaderComponent } from '@ural-sword/shared-ui';

import { REGISTRATION_ROUTING_BASE } from '../../registration/consts';

@Component({
  selector: 'app-tournament-info',
  imports: [RouterLink, UiLoaderComponent],
  templateUrl: './tournament-info.component.html',
  styleUrl: './tournament-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TournamentInfoComponent {
  readonly #registrationService = inject(RegistrationApiService);

  readonly tournamentId = input.required<string>();

  readonly #registrationData = toSignal(
    toObservable(this.tournamentId).pipe(
      switchMap((id) => this.#registrationService.listRegistrationTournament(id)),
      catchError(() => of(null)),
    ),
  );

  protected readonly TOURNAMENTS_URL = `/${REGISTRATION_ROUTING_BASE}`;
  protected readonly registrationData = computed(() => this.#registrationData() ?? null);
  protected readonly isLoading = computed(() => this.#registrationData() === undefined);
}
