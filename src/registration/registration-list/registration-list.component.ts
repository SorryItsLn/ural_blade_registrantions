import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CalendarDays, MapPin, Maximize2, Pencil } from 'lucide-angular';
import { catchError, map, of, switchMap } from 'rxjs';

import { AuthService, Tournament, TournamentApiService } from '@ural-sword/modules';
import {
  UiAvatarComponent,
  UiBadgeComponent,
  UiButtonComponent,
  UiIconButtonComponent,
  UiIconComponent,
  UiLinkifiedTextComponent,
  UiLoaderComponent,
  UiPhotoViewerComponent,
  UiSearchComponent,
  matchesTrigramSearch,
} from '@ural-sword/shared-ui';

import { buildAvatarUrl } from '../../app/media-url';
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
    UiAvatarComponent,
    UiBadgeComponent,
    UiButtonComponent,
    UiIconButtonComponent,
    UiIconComponent,
    UiLinkifiedTextComponent,
    UiLoaderComponent,
    UiPhotoViewerComponent,
    UiSearchComponent,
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
  protected readonly MAP_PIN_ICON = MapPin;
  protected readonly CALENDAR_ICON = CalendarDays;
  protected readonly EXPAND_ICON = Maximize2;
  protected readonly APPLY_URL = `/${REGISTRATION_ROUTING_BASE}/${REGISTRATION_ROUTING_LINKS.APPLY}`;
  protected readonly REGISTRATIONS_URL = `/${TOURNAMENT_BASE}/${TOURNAMENT_ROUTING_LINKS.REGISTRATIONS}`;
  protected readonly isAdmin = this.#authService.isAdmin;
  protected readonly editingTournament = signal<Tournament | null>(null);
  protected readonly updateSuccessMessage = signal<string | null>(null);
  protected readonly viewerPhoto = signal<string | null>(null);
  protected readonly viewerAlt = signal('');
  protected readonly searchQuery = signal('');
  protected readonly isLoading = computed(() => this.#tournaments() === undefined);
  protected readonly tournaments = computed(() =>
    [...(this.#tournaments() ?? [])].sort((first, second) =>
      first.date_start.localeCompare(second.date_start),
    ),
  );
  protected readonly filteredTournaments = computed(() => {
    const query = this.searchQuery();

    if (!query.trim()) {
      return this.tournaments();
    }

    return this.tournaments().filter((tournament) =>
      matchesTrigramSearch(query, getTournamentSearchText(tournament)),
    );
  });

  protected onSearch(value: string): void {
    this.searchQuery.set(value);
  }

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

  protected openPhoto(src: string, alt: string): void {
    this.viewerPhoto.set(src);
    this.viewerAlt.set(alt);
  }

  protected closePhoto(): void {
    this.viewerPhoto.set(null);
  }

  protected getTournamentAvatar(tournament: Tournament): string | null {
    return buildAvatarUrl(tournament.avatar_photo);
  }

  protected getStatus(tournament: Tournament): RegistrationStatus {
    return getRegistrationStatus(tournament);
  }
}

function getTournamentSearchText(tournament: Tournament): string {
  const nominations = tournament.nominations ?? [];

  return [
    tournament.name,
    tournament.city,
    tournament.description ?? '',
    ...nominations.map((nomination) => `${nomination.name} ${nomination.prefix ?? ''}`),
  ].join(' ');
}
