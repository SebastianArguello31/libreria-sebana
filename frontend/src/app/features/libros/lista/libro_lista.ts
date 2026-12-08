import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { Libro } from '../../../core/models/libro.models';
import { DialogoService } from '../../../core/services/dialogo.service';
import { LibroService } from '../../../core/services/libro.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { mensajeDeError } from '../../../core/utils/errores';

type FiltroEstado = 'todos' | 'activos' | 'inactivos';

// Listado de libros para el administrador, con resumen, búsqueda y filtro por estado
@Component({
  selector: 'app-libros-lista',
  imports: [RouterLink],
  templateUrl: './libro_lista.html',
  styleUrl: './libro_lista.scss',
})
export class LibrosLista {
  private readonly servicio = inject(LibroService);
  private readonly dialogos = inject(DialogoService);
  private readonly notificaciones = inject(NotificacionService);

  readonly libros = signal<Libro[]>([]);
  readonly busqueda = signal('');
  readonly estado = signal<FiltroEstado>('todos');
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly procesando = signal<number | null>(null);

  // Números del resumen
  readonly activos = computed(() => this.libros().filter((libro) => libro.activo));

  readonly sinStock = computed(() => this.activos().filter((libro) => libro.stock === 0).length);

  readonly ejemplares = computed(() =>
    this.activos().reduce((total, libro) => total + libro.stock, 0),
  );

  // El filtro se hace en el navegador: la lista completa ya está cargada
  readonly filtrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const estado = this.estado();

    return this.libros().filter((libro) => {
      const coincideEstado = estado === 'todos' || (estado === 'activos') === libro.activo;

      const coincideTexto = [libro.titulo, libro.autor, libro.isbn ?? ''].some((valor) =>
        valor.toLowerCase().includes(texto),
      );

      return coincideEstado && coincideTexto;
    });
  });

  constructor() {
    // Mensaje enviado por los formularios al crear o editar un libro
    const mensaje = history.state?.mensaje as string | undefined;

    if (mensaje) {
      this.notificaciones.exito(mensaje);

      // Evita repetir la notificación al recargar la página
      history.replaceState({ ...history.state, mensaje: undefined }, '');
    }

    this.cargar();
  }

  // GET /api/admin/libros
  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.servicio
      .listar()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (libros) => this.libros.set(libros),
        error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
      });
  }

  async cambiarEstado(libro: Libro): Promise<void> {
    const activar = !libro.activo;
    const accion = activar ? 'Activar' : 'Dar de baja';

    const confirmado = await this.dialogos.confirmar({
      titulo: `${accion} libro`,
      mensaje: `¿Deseas ${accion.toLowerCase()} "${libro.titulo}"?`,
      textoConfirmar: accion,
      variante: activar ? 'normal' : 'peligro',
    });

    if (!confirmado) return;

    const peticion: Observable<unknown> = activar
      ? this.servicio.cambiarEstado(libro.id, true)
      : this.servicio.darDeBaja(libro.id);

    this.procesando.set(libro.id);
    this.error.set(null);

    peticion.pipe(finalize(() => this.procesando.set(null))).subscribe({
      next: () => {
        this.notificaciones.exito(
          `"${libro.titulo}" ${activar ? 'fue activado' : 'fue dado de baja'}.`,
        );

        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
    });
  }
}
