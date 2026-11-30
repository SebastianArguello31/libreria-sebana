import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { Libro } from '../../../core/models/libro.models';
import { LibroService } from '../../../core/services/libro.service';
import { mensajeDeError } from '../../../core/utils/errores';

type FiltroEstado = 'todos' | 'activos' | 'inactivos';

@Component({
  selector: 'app-libros-lista',
  imports: [RouterLink],
  templateUrl: './libro_lista.html',
  styleUrl: './libro_lista.scss',
})
export class LibrosLista {
  private readonly servicio = inject(LibroService);

  readonly libros = signal<Libro[]>([]);
  readonly busqueda = signal('');
  readonly estado = signal<FiltroEstado>('todos');
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly aviso = signal<string | null>(history.state?.mensaje ?? null);
  readonly procesando = signal<number | null>(null);

  // Números del resumen
  readonly activos = computed(() => this.libros().filter((l) => l.activo));
  readonly sinStock = computed(() => this.activos().filter((l) => l.stock === 0).length);
  readonly ejemplares = computed(() => this.activos().reduce((total, l) => total + l.stock, 0));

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
    this.cargar();
  }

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

  cambiarEstado(libro: Libro): void {
    const activar = !libro.activo;
    if (!confirm(`¿${activar ? 'Activar' : 'Dar de baja'} "${libro.titulo}"?`)) return;

    const peticion: Observable<unknown> = activar
      ? this.servicio.cambiarEstado(libro.id, true)
      : this.servicio.darDeBaja(libro.id);

    this.procesando.set(libro.id);
    this.error.set(null);
    this.aviso.set(null);

    peticion.pipe(finalize(() => this.procesando.set(null))).subscribe({
      next: () => {
        this.aviso.set(`"${libro.titulo}" ${activar ? 'fue activado' : 'fue dado de baja'}.`);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
    });
  }
}
