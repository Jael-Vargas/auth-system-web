import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { TokenService } from '../../core/services/token.service';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { UserInfo } from '../../core/models/user-info.model';
import { extraerMensajeError } from '../../core/utils/http-error';

// Página de usuario protegida. Carga los datos del usuario autenticado desde
// /api/auth/me y permite copiar el token y cerrar sesión.
@Component({
  selector: 'app-profile',
  imports: [DatePipe],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly tokenService = inject(TokenService);
  private readonly toast = inject(ToastService);

  readonly usuario = signal<UserInfo | null>(null);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  readonly tokenVisible = signal(false);

  // El token solo se lee para mostrarlo/copiarlo. Nunca se escribe en consola.
  readonly token = this.tokenService.getToken() ?? '';
  readonly tokenEnmascarado = '•'.repeat(48);

  // Se calcula una vez: el token no cambia durante la vida de la página.
  readonly expiracion: Date | null = this.calcularExpiracion();

  ngOnInit(): void {
    // Si el token fuera inválido, el interceptor haría logout ante el 401.
    this.authService.loadCurrentUser().subscribe({
      next: (u) => {
        this.usuario.set(u);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(extraerMensajeError(err));
        this.cargando.set(false);
      },
    });
  }

  alternarToken(): void {
    this.tokenVisible.update((v) => !v);
  }

  async copiarToken(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.token);
      this.toast.exito('Token copiado al portapapeles.');
    } catch {
      this.toast.error('No se pudo copiar el token.');
    }
  }

  cerrarSesion(): void {
    this.authService.logout();
  }

  private calcularExpiracion(): Date | null {
    const ms = this.tokenService.getExpiration();
    return ms ? new Date(ms) : null;
  }
}
