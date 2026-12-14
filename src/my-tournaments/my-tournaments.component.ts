import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, take } from 'rxjs';

import { UserTournamentApiService, getApiErrorMessage } from '@ural-sword/modules';

import { MY_TOURNAMENTS_ERROR_FALLBACK } from './consts';

const registrations = [
  { nomination: 'id', nomination_name: 'name', users: [{ user_id: 1 }], teams: [{ teams_id: 1 }] },
];
@Component({
  selector: 'app-my-tournaments',
  templateUrl: './my-tournaments.component.html',
  styleUrl: './my-tournaments.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyTournamentsComponent {
  readonly #userTournamentService = inject(UserTournamentApiService);
  readonly #destroyRef = inject(DestroyRef);

  protected readonly tournaments = this.#userTournamentService.userTournamentsEntities;
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  constructor() {
    this.#load();
  }

  #load(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.#userTournamentService
      .getAll()
      .pipe(
        take(1),
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        error: (error: unknown) =>
          this.errorMessage.set(getApiErrorMessage(error, MY_TOURNAMENTS_ERROR_FALLBACK)),
      });
  }
}
