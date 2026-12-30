import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, finalize, of, take } from 'rxjs';

import {
  NominationApiService,
  UserTournamentApiService,
  UserTournamentNomination,
  getApiErrorMessage,
  getNominationLabel,
} from '@ural-sword/modules';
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
  readonly #nominationService = inject(NominationApiService);
  readonly #destroyRef = inject(DestroyRef);

  protected readonly tournaments = this.#userTournamentService.userTournamentsEntities;
  protected readonly APPLY_URL = `/${REGISTRATION_ROUTING_BASE}/${REGISTRATION_ROUTING_LINKS.APPLY}`;
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  constructor() {
    this.#load();
    this.#nominationService
      .getAll()
      .pipe(
        catchError(() => of(null)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe();
  }

  protected formatNomination(nomination: UserTournamentNomination): string {
    const fullNomination = this.#nominationService
      .nominationsEntities()
      .find((item) => item.id === nomination.nomination_id);

    return getNominationLabel(fullNomination ?? nomination);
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
