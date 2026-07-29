// Respuesta de login/registro. La API envuelve todo en este sobre con
// success/message; en login exitoso además trae token, expiration y refreshToken.
export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string | null;
  expiration?: string;
  refreshToken?: string | null;
}
