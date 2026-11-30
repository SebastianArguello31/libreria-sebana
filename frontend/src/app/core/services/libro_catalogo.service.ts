import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Libro } from '../models/libro.models';

// Catálogo público: solo libros activos, no requiere sesión.
@Injectable({ providedIn: 'root' })
export class LibroCatalogoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/libros`;

  // GET /api/libros
  listarActivos(): Observable<Libro[]> {
    return this.http.get<Libro[]>(this.url);
  }

  // GET /api/libros/{id}: detalle de un libro activo
  obtener(id: number): Observable<Libro> {
    return this.http.get<Libro>(`${this.url}/${id}`);
  }
}
