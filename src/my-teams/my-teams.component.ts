import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, forkJoin, take } from 'rxjs';

import type { Team } from '@ural-sword/modules';
import {
  AuthService,
  TeamApiService,
  UserApiService,
  getApiErrorMessage,
} from '@ural-sword/modules';
import {
  UiButtonComponent,
  UiLoaderComponent,
  UiPhotoViewerComponent,
} from '@ural-sword/shared-ui';

import { buildAvatarUrl } from '../app/media-url';
import { GENDER_LABELS } from '../registration/consts';
import { MY_TEAMS_BASE, MY_TEAMS_ERROR_FALLBACK, MY_TEAMS_ROUTING_LINKS } from './consts';
import { TeamFormModalComponent } from './team-form-modal';

@Component({
  selector: 'app-my-teams',
  imports: [TeamFormModalComponent, UiButtonComponent, UiLoaderComponent, UiPhotoViewerComponent],
  templateUrl: './my-teams.component.html',
  styleUrl: './my-teams.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyTeamsComponent {
  readonly #teamService = inject(TeamApiService);
  readonly #authService = inject(AuthService);
  readonly #userService = inject(UserApiService);
  readonly #destroyRef = inject(DestroyRef);

  protected readonly GENDER_LABELS = GENDER_LABELS;
  protected readonly CREATE_TEAM_URL = `/${MY_TEAMS_BASE}/${MY_TEAMS_ROUTING_LINKS.CREATE}`;
  protected readonly user = this.#userService.userMe;
  protected readonly teams = this.#teamService.teamsEntities;
  protected readonly myTeams = computed(() => {
    const user = this.user();

    return user ? this.teams().filter((team) => team.creator === user.id) : [];
  });
  protected readonly editingTeam = signal<Team | null>(null);
  protected readonly viewerPhoto = signal<string | null>(null);
  protected readonly viewerAlt = signal('');
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  constructor() {
    this.#load();
  }

  protected openPhoto(src: string, alt: string): void {
    this.viewerPhoto.set(src);
    this.viewerAlt.set(alt);
  }

  protected closePhoto(): void {
    this.viewerPhoto.set(null);
  }

  protected getTeamAvatar(team: Team): string | null {
    return buildAvatarUrl(team.avatar_photo);
  }

  protected getTeamInitials(team: Team): string {
    return team.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase();
  }

  protected getFighterSummary(team: Team): string {
    return this.#getRosterSummary(
      team.fighters.map((fighter) =>
        fighter.is_captain ? `${fighter.full_name} (капитан)` : fighter.full_name,
      ),
    );
  }

  protected getSupportSummary(team: Team): string {
    return this.#getRosterSummary(team.supports.map((support) => support.full_name));
  }

  protected openEdit(team: Team): void {
    this.editingTeam.set(team);
  }

  protected closeEdit(): void {
    this.editingTeam.set(null);
  }

  protected onUpdated(): void {
    this.editingTeam.set(null);
    this.#load();
  }

  #getRosterSummary(names: string[]): string {
    if (!names.length) {
      return '—';
    }

    const visibleNames = names.slice(0, 4);
    const hiddenCount = names.length - visibleNames.length;

    return hiddenCount > 0 ?
        `${visibleNames.join(', ')} + ещё ${hiddenCount}`
      : visibleNames.join(', ');
  }

  #load(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    forkJoin({ user: this.#authService.loadUser(), teams: this.#teamService.getAll() })
      .pipe(
        take(1),
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.#destroyRef),
      )
      .subscribe({
        error: (error: unknown) =>
          this.errorMessage.set(getApiErrorMessage(error, MY_TEAMS_ERROR_FALLBACK)),
      });
  }
}
