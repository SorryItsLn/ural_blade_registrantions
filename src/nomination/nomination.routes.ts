import { Routes } from '@angular/router';

import { adminGuard } from '../auth/auth.guard';
import { NOMINATION_ROUTING_LINKS } from './consts';

export const nominationRoutes: Routes = [
  {
    path: NOMINATION_ROUTING_LINKS.PAGE,
    data: { fullWidth: true },
    canActivate: [adminGuard],
    loadComponent: async () => (await import('./nomination-page')).NominationPageComponent,
  },
];
