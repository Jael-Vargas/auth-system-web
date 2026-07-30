import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  inject,
  input,
  output,
} from '@angular/core';

// Modal base reutilizable. Accesible: role="dialog", aria-modal, foco atrapado,
// cierre con Esc y con clic fuera, y bloqueo del scroll del body mientras
// está abierto. El contenido se proyecta con <ng-content>.
@Component({
  selector: 'app-modal',
  imports: [],
  templateUrl: './modal.html',
  styleUrl: './modal.css',
})
export class Modal implements OnInit, OnDestroy {
  readonly titulo = input.required<string>();
  readonly tituloId = input<string>('modal-titulo');
  readonly cerrar = output<void>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private elementoPrevio: HTMLElement | null = null;

  ngOnInit(): void {
    // Recordamos qué tenía el foco para devolvérselo al cerrar.
    this.elementoPrevio = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    queueMicrotask(() => this.enfocarPrimerCampo());
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
    this.elementoPrevio?.focus?.();
  }

  // Solo cierra si el clic fue en el overlay, no dentro del diálogo.
  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.cerrar.emit();
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.cerrar.emit();
      return;
    }
    if (event.key === 'Tab') {
      this.atraparFoco(event);
    }
  }

  private enfocables(): HTMLElement[] {
    const selector =
      'a[href], button:not([disabled]), textarea, input:not([disabled]), select, [tabindex]:not([tabindex="-1"])';
    return Array.from(
      this.host.nativeElement.querySelectorAll<HTMLElement>(selector),
    ).filter((el) => el.offsetParent !== null);
  }

  // Al abrir enfocamos el primer campo del formulario (no el botón de cerrar).
  private enfocarPrimerCampo(): void {
    const campo = this.host.nativeElement.querySelector<HTMLElement>(
      'input, select, textarea',
    );
    (campo ?? this.enfocables()[0])?.focus();
  }

  // Mantiene el foco dando la vuelta dentro del diálogo (Tab / Shift+Tab).
  private atraparFoco(event: KeyboardEvent): void {
    const items = this.enfocables();
    if (items.length === 0) {
      return;
    }
    const primero = items[0];
    const ultimo = items[items.length - 1];
    const activo = document.activeElement;

    if (event.shiftKey && activo === primero) {
      event.preventDefault();
      ultimo.focus();
    } else if (!event.shiftKey && activo === ultimo) {
      event.preventDefault();
      primero.focus();
    }
  }
}
