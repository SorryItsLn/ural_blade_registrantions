import { Routes } from '@angular/router';

import { AUTH_ROUTING_LINKS } from './consts';

export const authRoutes: Routes = [
  {
    path: AUTH_ROUTING_LINKS.SIGN_IN,
    loadComponent: async () => (await import('./auth.component')).AuthComponent,
  },
  {
    path: AUTH_ROUTING_LINKS.REGISTRATION,
    loadComponent: async () => (await import('./auth-registration')).AuthRegistrationComponent,
  },
];
