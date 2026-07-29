// Datos del usuario autenticado, tal como los devuelve GET /api/auth/me.
export interface UserInfo {
  id: string;
  email: string;
  nombre: string;
  roles: string[];
}
