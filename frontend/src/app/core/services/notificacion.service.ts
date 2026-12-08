import { Injectable, signal } from '@angular/core';

export type TipoNotificacion = 'exito' | 'error' | 'info';

export interface Notificacion {
  id: number;
  mensaje: string;
  tipo: TipoNotificacion;
}

// Publica avisos temporales desde cualquier pantalla de la aplicación.
@Injectable({ providedIn: 'root' })
export class NotificacionService {
  private readonly lista = signal<Notificacion[]>([]);
  private siguienteId = 1;

  readonly notificaciones = this.lista.asReadonly();

  exito(mensaje: string): void {
    this.mostrar(mensaje, 'exito');
  }

  error(mensaje: string): void {
    this.mostrar(mensaje, 'error', 6000);
  }

  info(mensaje: string): void {
    this.mostrar(mensaje, 'info');
  }

  cerrar(id: number): void {
    this.lista.update((notificaciones) =>
      notificaciones.filter((notificacion) => notificacion.id !== id),
    );
  }

  private mostrar(mensaje: string, tipo: TipoNotificacion, duracion = 4000): void {
    const notificacion: Notificacion = {
      id: this.siguienteId++,
      mensaje,
      tipo,
    };

    this.lista.update((notificaciones) => [...notificaciones, notificacion]);

    window.setTimeout(() => this.cerrar(notificacion.id), duracion);
  }
}
