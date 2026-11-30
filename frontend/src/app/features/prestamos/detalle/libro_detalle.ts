import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { formatDate } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Libro } from '../../../core/models/libro.models';
import { DIAS_MAXIMOS, DIAS_MINIMOS } from '../../../core/models/prestamo.models';
import { AuthService } from '../../../core/services/auth.service';
import { LibroCatalogoService } from '../../../core/services/libro_catalogo.service';
import { PrestamoService } from '../../../core/services/prestamo.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { mensajeDeValidacion } from '../../../core/utils/validacion';

// Detalle público de un libro; un socio lector puede pedir el préstamo desde acá
@Component({
  selector: 'app-libro-detalle',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './libro_detalle.html',
  styleUrl: './libro_detalle.scss',
})
export class LibroDetalle implements OnInit {
  private readonly librosApi = inject(LibroCatalogoService);
  private readonly prestamosApi = inject(PrestamoService);
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);

  // Viene de la ruta /libros/:id (withComponentInputBinding).
  readonly id = input.required<string>();

  readonly diasMinimos = DIAS_MINIMOS;
  readonly diasMaximos = DIAS_MAXIMOS;

  readonly libro = signal<Libro | null>(null);
  readonly cargando = signal(true);
  readonly solicitando = signal(false);
  readonly error = signal<string | null>(null);
  readonly aviso = signal<string | null>(null);

  readonly estaAutenticado = this.auth.estaAutenticado;
  // Qué se muestra en la parte de solicitud depende de la sesión y el rol
  readonly esLector = computed(() => this.auth.usuario()?.rol === 'USUARIO');
  readonly urlActual = computed(() => `/libros/${this.id()}`);

  readonly form = this.fb.nonNullable.group({
    duracionDias: [DIAS_MINIMOS, [Validators.required, Validators.min(DIAS_MINIMOS), Validators.max(DIAS_MAXIMOS)]],
  });

  // Carga el libro de la URL
  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);

    this.librosApi
      .obtener(Number(this.id()))
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (libro) => this.libro.set(libro),
        error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
      });
  }

  errorDuracion(): string | null {
    return mensajeDeValidacion(this.form.controls.duracionDias);
  }

  // POST /api/prestamos: crea el préstamo para el usuario del token
  solicitar(): void {
    const libro = this.libro();
    if (!libro) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.solicitando.set(true);
    this.error.set(null);
    this.aviso.set(null);

    this.prestamosApi
      .solicitar({ libroId: libro.id, ...this.form.getRawValue() })
      .pipe(finalize(() => this.solicitando.set(false)))
      .subscribe({
        next: (prestamo) => {
          // La fecha llega como "yyyy-MM-dd"; se muestra como dd/MM/yyyy
          const vence = formatDate(prestamo.fechaVencimiento, 'dd/MM/yyyy', 'en-US', 'UTC');
          this.aviso.set(`Préstamo registrado. Tenés que devolver el libro hasta el ${vence}.`);
          this.form.reset();
          this.cargar();
        },
        error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
      });
  }
}
