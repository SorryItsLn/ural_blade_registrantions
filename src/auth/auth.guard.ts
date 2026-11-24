import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '@ural-sword/modules';

import { AUTH_ROUTING_BASE } from './consts';

export const authRedirectGuard: CanActivateFn = () =>
  inject(AuthService).isAuth() || inject(Router).createUrlTree(['/', AUTH_ROUTING_BASE]);
