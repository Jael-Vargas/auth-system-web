import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Validador a nivel de grupo: la confirmación debe coincidir con la contraseña.
export function passwordMatchValidator(
  campo = 'password',
  confirmacion = 'confirmarPassword',
): ValidatorFn {
  return (grupo: AbstractControl): ValidationErrors | null => {
    const password = grupo.get(campo)?.value;
    const confirmar = grupo.get(confirmacion)?.value;
    if (!confirmar) {
      return null; // aún no ha escrito la confirmación
    }
    return password === confirmar ? null : { passwordMismatch: true };
  };
}
