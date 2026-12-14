import { Routes } from '@angular/router';

import { adminGuard, authRedirectGuard } from '../auth/auth.guard';
import { TOURNAMENT_ROUTING_LINKS, TOURNAMENT_ROUTING_PARAM } from './consts';

export const tournamentRoutes: Routes = [
  {
    path: TOURNAMENT_ROUTING_LINKS.CREATE,
    canActivate: [authRedirectGuard],
    loadComponent: async () => (await import('./tournament-create')).TournamentCreateComponent,
  },
  {
    path: `${TOURNAMENT_ROUTING_LINKS.REGISTRATIONS}/:${TOURNAMENT_ROUTING_PARAM}`,
    canActivate: [adminGuard],
    loadComponent: async () => (await import('./tournament-info')).TournamentInfoComponent,
  },
];
