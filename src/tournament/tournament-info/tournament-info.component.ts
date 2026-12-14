import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';

import { TournamentApiService } from '@ural-sword/modules';
import type { User } from '@ural-sword/modules';

import { GENDER_LABELS, REGISTRATION_ROUTING_BASE } from '../../registration/consts';

@Component({
  selector: 'app-tournament-info',
  imports: [DatePipe, RouterLink],
  templateUrl: './tournament-info.component.html',
  styleUrl: './tournament-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TournamentInfoComponent {
  readonly #tournamentService = inject(TournamentApiService);

  readonly tournamentId = input<string>();

  readonly #tournamentData = toSignal(
    toObservable(this.tournamentId).pipe(
      switchMap((id) => (id ? this.#tournamentService.getByKey(id) : of(null))),
      map((response) => response?.tournament ?? null),
      catchError(() => of(null)),
    ),
  );

  protected readonly GENDER_LABELS = GENDER_LABELS;
  protected readonly TOURNAMENTS_URL = `/${REGISTRATION_ROUTING_BASE}`;
  protected readonly tournament = computed(() => this.#tournamentData() ?? null);
  protected readonly users = computed(() => this.tournament()?.users ?? []);
  protected readonly teams = computed(() => this.tournament()?.teams ?? []);
  protected readonly individualNominations = computed(
    () => this.tournament()?.nominations.filter((nomination) => !nomination.mass) ?? [],
  );
  protected readonly massNominations = computed(
    () => this.tournament()?.nominations.filter((nomination) => nomination.mass === true) ?? [],
  );
  protected readonly isLoading = computed(() => this.#tournamentData() === undefined);

  protected getUserName(user: User): string {
    return [user.surname, user.name, user.patronymic].filter(Boolean).join(' ');
  }
}
