import { Component, inject, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { Modal } from '../../../shared/ui/modal/modal';
import { passwordRulesValidator } from '../../../shared/validators/password.validator';
import { passwordMatchValidator } from '../../../shared/validators/password-match.validator';
import { extraerMensajeError } from '../../../core/utils/http-error';

// Modal de registro. Valida en cliente con las mismas reglas que la API y, al
// registrar con éxito, notifica y se cierra (regresando a la landing).
@Component({
  selector: 'app-register-modal',
  imports: [ReactiveFormsModule, Modal],
  templateUrl: './register-modal.html',
  styleUrl: './register-modal.css',
})
export class RegisterModal {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly cerrar = output<void>();

  readonly enviando = signal(false);
  readonly errorServidor = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group(
    {
      nombreCompleto: ['', [Validators.required, Validators.maxLength(200)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, passwordRulesValidator()]],
      confirmarPassword: ['', [Validators.required]],
    },
    { validators: passwordMatchValidator() },
  );

  get f() {
    return this.form.controls;
  }

  enviar(): void {
    this.errorServidor.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    const { nombreCompleto, email, password } = this.form.getRawValue();
    this.authService.register({ nombreCompleto, email, password }).subscribe({
      next: () => {
        this.enviando.set(false);
        this.toast.exito('Cuenta creada. Ya puedes iniciar sesión.');
        this.cerrar.emit();
      },
      error: (err) => {
        this.enviando.set(false);
        this.errorServidor.set(extraerMensajeError(err));
      },
    });
  }
}
