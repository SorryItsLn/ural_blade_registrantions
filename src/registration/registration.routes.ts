import { Routes } from '@angular/router';

import { REGISTRATION_ROUTING_LINKS, REGISTRATION_TOURNAMENT_PARAM } from './consts';

export const registrationRoutes: Routes = [
  {
    path: REGISTRATION_ROUTING_LINKS.MAIN_PAGE,
    data: { fullWidth: true },
    loadComponent: async () => (await import('./registration-list')).RegistrationListComponent,
  },
  {
    path: REGISTRATION_ROUTING_LINKS.SUCCESS,
    loadComponent: async () =>
      (await import('./registration-success')).RegistrationSuccessComponent,
  },
  {
    path: `${REGISTRATION_ROUTING_LINKS.APPLY}/:${REGISTRATION_TOURNAMENT_PARAM}`,
    data: { fullWidth: true },
    loadComponent: async () => (await import('./registration-apply')).RegistrationApplyComponent,
  },
];
