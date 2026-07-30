import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Refleja EXACTAMENTE las reglas de Identity en la API (Program.cs):
// mínimo 8 caracteres, una mayúscula, una minúscula, un dígito y un símbolo.
// Si el cliente fuera más permisivo que el servidor, el usuario recibiría
// errores incomprensibles al registrarse. Devuelve el detalle de cada regla
// para poder mostrar cuáles faltan.
export function passwordRulesValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valor = (control.value as string) ?? '';
    if (!valor) {
      return null; // el validador 'required' se encarga del vacío
    }
    const reglas = {
      longitud: valor.length >= 8,
      mayuscula: /[A-Z]/.test(valor),
      minuscula: /[a-z]/.test(valor),
      digito: /\d/.test(valor),
      simbolo: /[^A-Za-z0-9]/.test(valor),
    };
    const cumpleTodo = Object.values(reglas).every(Boolean);
    return cumpleTodo ? null : { passwordRules: reglas };
  };
}
