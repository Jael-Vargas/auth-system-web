import { HttpErrorResponse } from '@angular/common/http';

// Traduce el error HTTP de la API a un mensaje legible. La API responde de dos
// formas ante un 400: el sobre { success, message } (errores de negocio o de
// Identity unidos por coma) o un ProblemDetails { errors: { campo: [...] } }
// cuando falla la validación de ModelState. Contemplamos ambas.
export function extraerMensajeError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const cuerpo = error.error as
      | { message?: string; errors?: Record<string, string[]> }
      | string
      | null;

    if (cuerpo && typeof cuerpo === 'object') {
      if (typeof cuerpo.message === 'string' && cuerpo.message.trim()) {
        return cuerpo.message;
      }
      if (cuerpo.errors && typeof cuerpo.errors === 'object') {
        const mensajes = Object.values(cuerpo.errors).flat();
        if (mensajes.length) {
          return mensajes.join(' ');
        }
      }
    }

    // status 0 = no hubo respuesta (API apagada, CORS o certificado no confiado).
    if (error.status === 0) {
      return 'No se pudo conectar con el servidor. Verifica que la API esté encendida.';
    }
  }
  return 'No pudimos completar la acción. Inténtalo de nuevo en un momento.';
}
