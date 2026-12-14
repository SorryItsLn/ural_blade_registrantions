import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of, take } from 'rxjs';

import { AuthService } from '@ural-sword/modules';

import { REGISTRATION_ROUTING_BASE } from '../registration/consts';
import { AUTH_ROUTING_BASE } from './consts';

export const authRedirectGuard: CanActivateFn = () =>
  inject(AuthService).isAuth() || inject(Router).createUrlTree(['/', AUTH_ROUTING_BASE]);

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuth()) {
    return router.createUrlTree(['/', AUTH_ROUTING_BASE]);
  }

  if (authService.isAdmin()) {
    return true;
  }

  const homeUrl = router.createUrlTree([`/${REGISTRATION_ROUTING_BASE}`]);

  return authService.loadUser().pipe(
    map(() => (authService.isAdmin() ? true : homeUrl)),
    catchError(() => of(homeUrl)),
    take(1),
  );
};
