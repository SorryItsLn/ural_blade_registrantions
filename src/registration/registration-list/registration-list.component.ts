import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';

import { Tournament, TournamentApiService } from '@ural-sword/modules';

import {
  REGISTRATION_ROUTING_BASE,
  REGISTRATION_ROUTING_LINKS,
  REGISTRATION_STATUS_LABELS,
} from '../consts';
import { RegistrationStatus, getRegistrationStatus } from '../utils';

@Component({
  selector: 'app-registration-list',
  imports: [DatePipe, RouterLink],
  templateUrl: './registration-list.component.html',
  styleUrl: './registration-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrationListComponent {
  readonly #tournamentService = inject(TournamentApiService);

  readonly #tournaments = toSignal(
    this.#tournamentService.getAll({ actual: 'yes' }).pipe(
      map(({ tournament }) => tournament),
      catchError(() => of<Tournament[]>([])),
    ),
  );

  protected readonly REGISTRATION_STATUS_LABELS = REGISTRATION_STATUS_LABELS;
  protected readonly APPLY_URL = `/${REGISTRATION_ROUTING_BASE}/${REGISTRATION_ROUTING_LINKS.APPLY}`;
  protected readonly isLoading = computed(() => this.#tournaments() === undefined);
  protected readonly tournaments = computed(() =>
    [...(this.#tournaments() ?? [])].sort((first, second) =>
      first.date_start.localeCompare(second.date_start),
    ),
  );

  protected getStatus(tournament: Tournament): RegistrationStatus {
    return getRegistrationStatus(tournament);
  }
}
