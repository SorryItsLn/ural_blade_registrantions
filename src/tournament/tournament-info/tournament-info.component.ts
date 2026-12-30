import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';

import {
  MassNominationRegistration,
  NominationApiService,
  RegistrationApiService,
  getNominationLabel,
} from '@ural-sword/modules';
import { UiButtonComponent, UiLoaderComponent } from '@ural-sword/shared-ui';

import { REGISTRATION_ROUTING_BASE } from '../../registration/consts';
import { TeamGroupsModalComponent, TeamGroupsNomination } from '../team-groups-modal';

@Component({
  selector: 'app-tournament-info',
  imports: [RouterLink, TeamGroupsModalComponent, UiButtonComponent, UiLoaderComponent],
  templateUrl: './tournament-info.component.html',
  styleUrl: './tournament-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TournamentInfoComponent {
  readonly #registrationService = inject(RegistrationApiService);
  readonly #nominationService = inject(NominationApiService);
  readonly #destroyRef = inject(DestroyRef);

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
  protected readonly groupNomination = signal<TeamGroupsNomination | null>(null);

  constructor() {
    this.#nominationService
      .getAll()
      .pipe(
        catchError(() => of(null)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe();
  }

  protected formatNominationLabel(nomination: { nomination_id: string; name: string }): string {
    const fullNomination = this.#nominationService
      .nominationsEntities()
      .find((item) => item.id === nomination.nomination_id);

    return getNominationLabel(fullNomination ?? nomination);
  }

  protected openGroups(nomination: MassNominationRegistration): void {
    const fullNomination = this.#nominationService
      .nominationsEntities()
      .find((item) => item.id === nomination.nomination_id);

    this.groupNomination.set({
      name: fullNomination?.name ?? nomination.name,
      label: this.formatNominationLabel(nomination),
    });
  }

  protected closeGroups(): void {
    this.groupNomination.set(null);
  }
}
