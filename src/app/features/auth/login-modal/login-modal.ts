import { Component, inject, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { Modal } from '../../../shared/ui/modal/modal';
import { extraerMensajeError } from '../../../core/utils/http-error';

// Modal de login. Ante error del servidor muestra el mensaje sin cerrar el
// modal; con éxito cierra y navega a la página de perfil.
@Component({
  selector: 'app-login-modal',
  imports: [ReactiveFormsModule, Modal],
  templateUrl: './login-modal.html',
  styleUrl: './login-modal.css',
})
export class LoginModal {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly cerrar = output<void>();

  readonly enviando = signal(false);
  readonly errorServidor = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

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
    const { email, password } = this.form.getRawValue();
    this.authService.login({ email, password }).subscribe({
      next: (res) => {
        this.enviando.set(false);
        if (res.token) {
          this.cerrar.emit();
          this.router.navigate(['/perfil']);
        } else {
          this.errorServidor.set(res.message || 'No se pudo iniciar sesión.');
        }
      },
      error: (err) => {
        this.enviando.set(false);
        this.errorServidor.set(extraerMensajeError(err));
      },
    });
  }
}
