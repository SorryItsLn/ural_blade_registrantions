import { Routes } from '@angular/router';

import { authRedirectGuard } from '../auth/auth.guard';
import { TOURNAMENT_ROUTING_LINKS } from './consts';

export const tournamentRoutes: Routes = [
  {
    path: TOURNAMENT_ROUTING_LINKS.CREATE,
    canActivate: [authRedirectGuard],
    loadComponent: async () => (await import('./tournament-create')).TournamentCreateComponent,
  },
];
