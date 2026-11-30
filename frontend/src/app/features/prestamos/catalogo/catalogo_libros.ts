import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Libro } from '../../../core/models/libro.models';
import { LibroCatalogoService } from '../../../core/services/libro_catalogo.service';
import { mensajeDeError } from '../../../core/utils/errores';

// Catálogo público: lista de libros activos con buscador
@Component({
  selector: 'app-catalogo-libros',
  imports: [RouterLink],
  templateUrl: './catalogo_libros.html',
  styleUrl: './catalogo_libros.scss',
})
export class CatalogoLibros {
  private readonly librosApi = inject(LibroCatalogoService);

  readonly libros = signal<Libro[]>([]);
  readonly busqueda = signal('');
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  // Filtra por título, autor o ISBN mientras se escribe
  readonly librosVisibles = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.libros().filter((libro) =>
      [libro.titulo, libro.autor, libro.isbn ?? ''].some((valor) =>
        valor.toLowerCase().includes(texto),
      ),
    );
  });

  constructor() {
    this.cargar();
  }

  // GET /api/libros (no requiere sesión)
  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.librosApi
      .listarActivos()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (libros) => this.libros.set(libros),
        error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
      });
  }
}
