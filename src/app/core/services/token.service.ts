import { Injectable } from '@angular/core';

interface JwtPayload {
  exp?: number;
  [clave: string]: unknown;
}

// Maneja el token JWT: guardarlo, leerlo, borrarlo y leer su expiración.
// Se usa sessionStorage (no localStorage) para que la sesión muera al cerrar
// la pestaña, apropiado en equipos compartidos de la escuela (CLAUDE.md sección 9).
@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly storageKey = 'umbral.token';

  setToken(token: string): void {
    sessionStorage.setItem(this.storageKey, token);
  }

  getToken(): string | null {
    return sessionStorage.getItem(this.storageKey);
  }

  clear(): void {
    sessionStorage.removeItem(this.storageKey);
  }

  // Decodifica el payload del JWT (segunda parte del token). NO verifica la
  // firma: eso es responsabilidad de la API. Solo lo usamos para leer 'exp'.
  private decodePayload(token: string): JwtPayload | null {
    const partes = token.split('.');
    if (partes.length !== 3) {
      return null;
    }
    try {
      // base64url -> base64, luego decodificar respetando caracteres unicode.
      const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
          .join(''),
      );
      return JSON.parse(json) as JwtPayload;
    } catch {
      return null;
    }
  }

  // Momento de expiración en milisegundos, o null si no se puede determinar.
  getExpiration(token: string | null = this.getToken()): number | null {
    if (!token) {
      return null;
    }
    const payload = this.decodePayload(token);
    if (!payload?.exp) {
      return null;
    }
    return payload.exp * 1000;
  }

  // Un token sin expiración legible se considera inválido (expirado).
  isExpired(token: string | null = this.getToken()): boolean {
    const exp = this.getExpiration(token);
    if (exp === null) {
      return true;
    }
    return Date.now() >= exp;
  }
}
