import { Routes } from '@angular/router';

import { AUTH_ROUTING_BASE } from '../auth/consts';
import { NOMINATION_BASE } from '../nomination/consts';
import { REGISTRATION_ROUTING_BASE } from '../registration/consts';
import { TOURNAMENT_BASE } from '../tournament/consts';

export const appRoutes: Routes = [
  { path: '', redirectTo: `/${REGISTRATION_ROUTING_BASE}`, pathMatch: 'full' },
  {
    path: REGISTRATION_ROUTING_BASE,
    loadChildren: async () => (await import('../registration')).registrationRoutes,
  },
  { path: AUTH_ROUTING_BASE, loadChildren: async () => (await import('../auth')).authRoutes },
  {
    path: NOMINATION_BASE,
    loadChildren: async () => (await import('../nomination')).nominationRoutes,
  },
  {
    path: TOURNAMENT_BASE,
    loadChildren: async () => (await import('../tournament')).tournamentRoutes,
  },
  { path: '**', loadComponent: async () => (await import('../not-found')).NotFoundComponent },
];
