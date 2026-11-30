import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Rol } from '../models/auth.models';

// Solo para visitantes: si ya hay sesión, vuelve al catálogo.
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.estaAutenticado() ? router.createUrlTree(['/']) : true;
};

// Exige sesión y alguno de los roles indicados. Sin sesión, manda al login y vuelve después.
export const rolGuard = (...roles: Rol[]): CanActivateFn => {
  return (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (!auth.estaAutenticado()) {
      return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
    }

    return auth.tieneRol(...roles) ? true : router.createUrlTree(['/']);
  };
};
