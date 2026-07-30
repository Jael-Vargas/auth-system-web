import { Component, inject } from '@angular/core';
import { ToastService } from './toast.service';

// Contenedor de notificaciones. Se monta una vez en la raíz de la app.
@Component({
  selector: 'app-toast',
  imports: [],
  templateUrl: './toast.html',
  styleUrl: './toast.css',
})
export class Toast {
  private readonly toastService = inject(ToastService);
  readonly toasts = this.toastService.toasts;

  cerrar(id: number): void {
    this.toastService.cerrar(id);
  }
}
