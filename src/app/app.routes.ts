import { Routes } from '@angular/router';

import { authRedirectGuard } from '../auth/auth.guard';
import { AUTH_ROUTING_BASE } from '../auth/consts';
import { MY_TEAMS_BASE, MY_TEAMS_ROUTING_LINKS } from '../my-teams/consts';
import { MY_TOURNAMENTS_BASE } from '../my-tournaments/consts';
import { NOMINATION_BASE } from '../nomination/consts';
import { PROFILE_BASE } from '../profile/consts';
import { REGISTRATION_ROUTING_BASE } from '../registration/consts';
import { TOURNAMENT_BASE } from '../tournament/consts';

export const appRoutes: Routes = [
  {
    path: '',
    data: { fullWidth: true },
    loadComponent: async () => (await import('../home')).HomeComponent,
  },
  {
    path: REGISTRATION_ROUTING_BASE,
    loadChildren: async () => (await import('../registration')).registrationRoutes,
  },
  { path: AUTH_ROUTING_BASE, loadChildren: async () => (await import('../auth')).authRoutes },
  {
    path: PROFILE_BASE,
    canActivate: [authRedirectGuard],
    loadComponent: async () => (await import('../profile')).ProfileComponent,
  },
  {
    path: MY_TOURNAMENTS_BASE,
    data: { fullWidth: true },
    canActivate: [authRedirectGuard],
    loadComponent: async () => (await import('../my-tournaments')).MyTournamentsComponent,
  },
  {
    path: `${MY_TEAMS_BASE}/${MY_TEAMS_ROUTING_LINKS.CREATE}`,
    canActivate: [authRedirectGuard],
    loadComponent: async () => (await import('../my-teams')).TeamCreateComponent,
  },
  {
    path: MY_TEAMS_BASE,
    data: { fullWidth: true },
    canActivate: [authRedirectGuard],
    loadComponent: async () => (await import('../my-teams')).MyTeamsComponent,
  },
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
