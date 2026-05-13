import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  if (authService.currentUser()) {
    return true;
  }

  toast.info('Inicia sesión para acceder a esta sección');
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }
  });
};
