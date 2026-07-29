import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Protege rutas privadas. Es conveniencia de UX, no seguridad real: la
// seguridad la impone la API con [Authorize]. Si no hay sesión válida,
// redirige a la landing en vez de dejar entrar por URL directa.
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }
  return router.createUrlTree(['/']);
};
