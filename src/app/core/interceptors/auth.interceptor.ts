import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TokenService } from '../services/token.service';
import { AuthService } from '../services/auth.service';

// Agrega el header Authorization solo a las peticiones que van a nuestra API,
// y ante un 401 cierra la sesión y regresa a la landing.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const authService = inject(AuthService);

  const esApi = req.url.startsWith(environment.apiBaseUrl);
  const token = tokenService.getToken();

  const request =
    esApi && token
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      // Sesión inválida o expirada contra la API: cerramos sesión.
      if (error.status === 401 && esApi) {
        authService.logout();
      }
      return throwError(() => error);
    }),
  );
};
