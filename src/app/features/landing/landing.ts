import { Component, signal } from '@angular/core';
import { RegisterModal } from '../auth/register-modal/register-modal';
import { LoginModal } from '../auth/login-modal/login-modal';

// Landing pública de Umbral. Controla la apertura de los modales de registro
// y login mediante señales.
@Component({
  selector: 'app-landing',
  imports: [RegisterModal, LoginModal],
  templateUrl: './landing.html',
  styleUrl: './landing.css',
})
export class Landing {
  readonly mostrarRegistro = signal(false);
  readonly mostrarLogin = signal(false);
}
