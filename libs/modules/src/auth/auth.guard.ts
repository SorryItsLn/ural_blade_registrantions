import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';

import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => inject(AuthService).isAuth();

export const unAuthGuard: CanActivateFn = () => !inject(AuthService).isAuth();
