import { Routes } from '@angular/router';

export const TOURNAMENT_BASE = 'tournament';

export const tournamentRoutes: Routes = [
  {
    path: 'create',
    loadComponent: async () =>
      (await import('./toornament-create/toornament-create.component')).TournamentCreateComponent,
  },
];
