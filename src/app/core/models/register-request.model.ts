// Cuerpo que espera POST /api/auth/register.
// La API usa un único campo "nombreCompleto" (no nombre/apellidos separados).
export interface RegisterRequest {
  nombreCompleto: string;
  email: string;
  password: string;
}
