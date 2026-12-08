import { Injectable, signal } from '@angular/core';

export type VarianteDialogo = 'normal' | 'peligro';

export interface OpcionesDialogo {
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  variante?: VarianteDialogo;
}

export interface DialogoVisible extends Required<OpcionesDialogo> {
  id: number;
}

interface DialogoPendiente {
  vista: DialogoVisible;
  resolver: (confirmado: boolean) => void;
}

// Administra una cola de confirmaciones para que toda la aplicación
// utilice el mismo diálogo.
@Injectable({ providedIn: 'root' })
export class DialogoService {
  private readonly dialogoActual = signal<DialogoVisible | null>(null);
  private readonly cola: DialogoPendiente[] = [];
  private pendiente: DialogoPendiente | null = null;
  private siguienteId = 1;

  readonly visible = this.dialogoActual.asReadonly();

  confirmar(opciones: OpcionesDialogo): Promise<boolean> {
    return new Promise((resolver) => {
      this.cola.push({
        vista: {
          id: this.siguienteId++,
          titulo: opciones.titulo,
          mensaje: opciones.mensaje,
          textoConfirmar: opciones.textoConfirmar ?? 'Confirmar',
          textoCancelar: opciones.textoCancelar ?? 'Cancelar',
          variante: opciones.variante ?? 'normal',
        },
        resolver,
      });

      this.mostrarSiguiente();
    });
  }

  responder(confirmado: boolean): void {
    const pendiente = this.pendiente;
    if (!pendiente) return;

    this.pendiente = null;
    this.dialogoActual.set(null);
    pendiente.resolver(confirmado);

    this.mostrarSiguiente();
  }

  private mostrarSiguiente(): void {
    if (this.pendiente || this.cola.length === 0) return;

    this.pendiente = this.cola.shift()!;
    this.dialogoActual.set(this.pendiente.vista);
  }
}
