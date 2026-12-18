import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Pencil } from 'lucide-angular';
import { catchError, map, of, switchMap } from 'rxjs';

import { AuthService, Tournament, TournamentApiService } from '@ural-sword/modules';
import {
  UiButtonComponent,
  UiIconButtonComponent,
  UiIconComponent,
  UiLoaderComponent,
} from '@ural-sword/shared-ui';

import { TOURNAMENT_BASE, TOURNAMENT_ROUTING_LINKS } from '../../tournament/consts';
import { TournamentEditModalComponent } from '../../tournament/tournament-edit-modal';
import {
  REGISTRATION_ROUTING_BASE,
  REGISTRATION_ROUTING_LINKS,
  REGISTRATION_STATUS_LABELS,
} from '../consts';
import { RegistrationStatus, getRegistrationStatus } from '../utils';

@Component({
  selector: 'app-registration-list',
  imports: [
    DatePipe,
    RouterLink,
    TournamentEditModalComponent,
    UiButtonComponent,
    UiIconButtonComponent,
    UiIconComponent,
    UiLoaderComponent,
  ],
  templateUrl: './registration-list.component.html',
  styleUrl: './registration-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrationListComponent {
  readonly #tournamentService = inject(TournamentApiService);
  readonly #authService = inject(AuthService);

  readonly #refresh = signal(0);
  readonly #tournaments = toSignal(
    toObservable(this.#refresh).pipe(
      switchMap(() =>
        this.#tournamentService.getAll({ actual: 'yes' }).pipe(
          map(({ tournament }) => tournament),
          catchError(() => of<Tournament[]>([])),
        ),
      ),
    ),
  );

  protected readonly REGISTRATION_STATUS_LABELS = REGISTRATION_STATUS_LABELS;
  protected readonly PENCIL_ICON = Pencil;
  protected readonly APPLY_URL = `/${REGISTRATION_ROUTING_BASE}/${REGISTRATION_ROUTING_LINKS.APPLY}`;
  protected readonly REGISTRATIONS_URL = `/${TOURNAMENT_BASE}/${TOURNAMENT_ROUTING_LINKS.REGISTRATIONS}`;
  protected readonly isAdmin = this.#authService.isAdmin;
  protected readonly editingTournament = signal<Tournament | null>(null);
  protected readonly updateSuccessMessage = signal<string | null>(null);
  protected readonly isLoading = computed(() => this.#tournaments() === undefined);
  protected readonly tournaments = computed(() =>
    [...(this.#tournaments() ?? [])].sort((first, second) =>
      first.date_start.localeCompare(second.date_start),
    ),
  );

  protected openEdit(tournament: Tournament): void {
    this.updateSuccessMessage.set(null);
    this.editingTournament.set(tournament);
  }

  protected closeEdit(): void {
    this.editingTournament.set(null);
  }

  protected onUpdated(): void {
    this.editingTournament.set(null);
    this.updateSuccessMessage.set('Турнир обновлён');
    this.#refresh.update((value) => value + 1);
  }

  protected getStatus(tournament: Tournament): RegistrationStatus {
    return getRegistrationStatus(tournament);
  }
}
