import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TokenService } from './token.service';
import { LoginRequest } from '../models/login-request.model';
import { RegisterRequest } from '../models/register-request.model';
import { AuthResponse } from '../models/auth-response.model';
import { UserInfo } from '../models/user-info.model';

// Concentra toda la lógica de sesión: registro, login, carga del usuario,
// logout y consulta de si hay sesión válida. Los componentes no hablan con
// la API directamente, solo con este servicio.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly tokenService = inject(TokenService);
  private readonly authUrl = `${environment.apiBaseUrl}/auth`;

  // Estado del usuario en sesión como señal de solo lectura hacia afuera.
  private readonly _currentUser = signal<UserInfo | null>(null);
  readonly currentUser = this._currentUser.asReadonly();

  // La API responde 200 en éxito o 400 (con { success:false, message }) en error.
  // El 400 llega como error HTTP y lo interpreta el componente.
  register(data: RegisterRequest): Observable<void> {
    return this.http
      .post<AuthResponse>(`${this.authUrl}/register`, data)
      .pipe(map(() => void 0));
  }

  // En login exitoso guarda el token en sessionStorage.
  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.authUrl}/login`, data).pipe(
      tap((res) => {
        if (res.token) {
          this.tokenService.setToken(res.token);
        }
      }),
    );
  }

  // Trae los datos del usuario autenticado desde el endpoint protegido /me.
  loadCurrentUser(): Observable<UserInfo> {
    return this.http
      .get<UserInfo>(`${this.authUrl}/me`)
      .pipe(tap((user) => this._currentUser.set(user)));
  }

  // Limpia token y estado, y vuelve a la landing. replaceUrl evita que el
  // botón "atrás" del navegador regrese a la página protegida.
  logout(): void {
    this.tokenService.clear();
    this._currentUser.set(null);
    this.router.navigate(['/'], { replaceUrl: true });
  }

  // Hay sesión válida solo si existe token Y no está expirado.
  isAuthenticated(): boolean {
    const token = this.tokenService.getToken();
    return !!token && !this.tokenService.isExpired(token);
  }
}
