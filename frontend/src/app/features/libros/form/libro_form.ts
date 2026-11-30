import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { LibroService } from '../../../core/services/libro.service';
import { erroresDeCampos, mensajeDeError } from '../../../core/utils/errores';
import { mensajeDeValidacion } from '../../../core/utils/validacion';

type Campo = 'titulo' | 'autor' | 'isbn' | 'editorial' | 'anioPublicacion' | 'descripcion' | 'stock';

// Alta (/admin/libros/nuevo) y edición (/admin/libros/:id) de libros.
@Component({
  selector: 'app-libro-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './libro_form.html',
  styleUrl: './libro_form.scss',
})
export class LibroForm implements OnInit {
  private readonly libros = inject(LibroService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);
  readonly cargando = signal(false);
  readonly cargaFallida = signal(false);
  readonly guardando = signal(false);
  readonly error = signal<string | null>(null);
  private readonly erroresServidor = signal<Partial<Record<Campo, string>>>({});

  // Mismas reglas que LibroRequest en el backend (Bean Validation)
  readonly form = this.fb.group({
    titulo: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(200)]),
    autor: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(150)]),
    isbn: this.fb.nonNullable.control('', Validators.maxLength(20)),
    editorial: this.fb.nonNullable.control('', Validators.maxLength(120)),
    anioPublicacion: this.fb.control<number | null>(null, [Validators.min(1), Validators.max(32767)]),
    descripcion: this.fb.nonNullable.control('', Validators.maxLength(5000)),
    stock: this.fb.nonNullable.control(1, [Validators.required, Validators.min(0)]),
  });

  // En edición, carga el libro y completa el formulario
  ngOnInit(): void {
    if (!this.esEdicion()) return;

    this.cargando.set(true);
    this.libros
      .obtener(Number(this.id()))
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (libro) =>
          this.form.patchValue({
            ...libro,
            isbn: libro.isbn ?? '',
            editorial: libro.editorial ?? '',
            descripcion: libro.descripcion ?? '',
          }),
        error: (err: HttpErrorResponse) => {
          this.cargaFallida.set(true);
          this.error.set(mensajeDeError(err));
        },
      });
  }

  // Crea (POST) o actualiza (PUT) según si hay id
  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    this.error.set(null);
    this.erroresServidor.set({});

    // El backend recorta espacios y guarda los textos vacíos como null
    const datos = this.form.getRawValue();
    const peticion = this.esEdicion()
      ? this.libros.actualizar(Number(this.id()), datos)
      : this.libros.crear(datos);

    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () =>
        this.router.navigate(['/admin/libros'], {
          state: { mensaje: this.esEdicion() ? 'Libro actualizado.' : 'Libro creado.' },
        }),
      error: (err: HttpErrorResponse) => {
        if (err.status === 409) {
          // El único conflicto posible al guardar un libro es el ISBN repetido
          this.erroresServidor.set({ isbn: mensajeDeError(err) });
          return;
        }
        const campos = erroresDeCampos(err);
        this.erroresServidor.set(campos);
        if (Object.keys(campos).length === 0) {
          this.error.set(mensajeDeError(err));
        }
      },
    });
  }

  // Primero el error local; si no hay, el que devolvió el servidor
  errorDe(campo: Campo): string | null {
    const control = this.form.controls[campo];
    return mensajeDeValidacion(control) ?? this.erroresServidor()[campo] ?? null;
  }
}
