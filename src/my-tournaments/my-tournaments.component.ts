import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize, take } from 'rxjs';

import { UserTournamentApiService, getApiErrorMessage } from '@ural-sword/modules';
import { UiLoaderComponent } from '@ural-sword/shared-ui';

import { REGISTRATION_ROUTING_BASE, REGISTRATION_ROUTING_LINKS } from '../registration/consts';
import { MY_TOURNAMENTS_ERROR_FALLBACK } from './consts';

@Component({
  selector: 'app-my-tournaments',
  imports: [RouterLink, UiLoaderComponent],
  templateUrl: './my-tournaments.component.html',
  styleUrl: './my-tournaments.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyTournamentsComponent {
  readonly #userTournamentService = inject(UserTournamentApiService);
  readonly #destroyRef = inject(DestroyRef);

  protected readonly tournaments = this.#userTournamentService.userTournamentsEntities;
  protected readonly APPLY_URL = `/${REGISTRATION_ROUTING_BASE}/${REGISTRATION_ROUTING_LINKS.APPLY}`;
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
