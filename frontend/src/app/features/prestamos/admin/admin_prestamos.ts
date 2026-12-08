import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, finalize, forkJoin } from 'rxjs';
import { Usuario } from '../../../core/models/auth.models';
import { Libro } from '../../../core/models/libro.models';
import {
  DIAS_MAXIMOS,
  DIAS_MINIMOS,
  ETIQUETA_ESTADO,
  Prestamo,
} from '../../../core/models/prestamo.models';
import { DialogoService } from '../../../core/services/dialogo.service';
import { LibroCatalogoService } from '../../../core/services/libro_catalogo.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { PrestamoService } from '../../../core/services/prestamo.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { ETIQUETA_VENCIMIENTO, vencimientoDe } from '../../../core/utils/prestamos';
import { mensajeDeValidacion } from '../../../core/utils/validacion';

type FiltroPrestamos = 'activos' | 'historial' | 'todos';

// Gestión de préstamos del administrador
@Component({
  selector: 'app-admin-prestamos',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './admin_prestamos.html',
  styleUrl: './admin_prestamos.scss',
})
export class AdminPrestamos {
  private readonly prestamosApi = inject(PrestamoService);
  private readonly usuariosApi = inject(UsuarioService);
  private readonly librosApi = inject(LibroCatalogoService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogos = inject(DialogoService);
  private readonly notificaciones = inject(NotificacionService);

  readonly etiquetaEstado = ETIQUETA_ESTADO;
  readonly etiquetaVencimiento = ETIQUETA_VENCIMIENTO;
  readonly vencimientoDe = vencimientoDe;
  readonly diasMinimos = DIAS_MINIMOS;
  readonly diasMaximos = DIAS_MAXIMOS;

  readonly prestamos = signal<Prestamo[]>([]);
  readonly usuarios = signal<Usuario[]>([]);
  readonly libros = signal<Libro[]>([]);

  readonly librosDisponibles = computed(() => this.libros().filter((libro) => libro.stock > 0));

  readonly filtro = signal<FiltroPrestamos>('activos');

  readonly activos = computed(() =>
    this.prestamos().filter((prestamo) => prestamo.estado === 'PRESTADO'),
  );

  readonly historial = computed(() =>
    this.prestamos().filter((prestamo) => prestamo.estado !== 'PRESTADO'),
  );

  readonly vencidos = computed(
    () => this.activos().filter((prestamo) => vencimientoDe(prestamo) === 'vencido').length,
  );

  readonly porVencer = computed(
    () => this.activos().filter((prestamo) => vencimientoDe(prestamo) === 'por-vencer').length,
  );

  readonly prestamosVisibles = computed(() => {
    const filtro = this.filtro();

    if (filtro === 'activos') return this.activos();
    if (filtro === 'historial') return this.historial();

    return this.prestamos();
  });

  readonly cargando = signal(false);
  readonly mostrandoRegistro = signal(false);
  readonly procesandoRegistro = signal(false);
  readonly procesandoId = signal<number | null>(null);
  readonly prestamoRenovacion = signal<Prestamo | null>(null);
  readonly error = signal<string | null>(null);

  readonly formRegistro = this.fb.group({
    usuarioId: this.fb.control<number | null>(null, Validators.required),
    libroId: this.fb.control<number | null>(null, Validators.required),
    duracionDias: this.fb.nonNullable.control(DIAS_MINIMOS, [
      Validators.required,
      Validators.min(DIAS_MINIMOS),
      Validators.max(DIAS_MAXIMOS),
    ]),
  });

  readonly formRenovacion = this.fb.nonNullable.group({
    duracionTotalDias: [DIAS_MINIMOS],
  });

  constructor() {
    this.cargar();
  }

  // Pide préstamos, lectores activos y libros simultáneamente
  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    forkJoin({
      prestamos: this.prestamosApi.listarTodos(),
      usuarios: this.usuariosApi.listar({
        rol: 'USUARIO',
        activo: true,
        page: 0,
        size: 50,
        sort: 'nombreCompleto,asc',
      }),
      libros: this.librosApi.listarActivos(),
    })
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: ({ prestamos, usuarios, libros }) => {
          this.prestamos.set(prestamos);
          this.usuarios.set(usuarios.content);
          this.libros.set(libros);
        },
        error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
      });
  }

  cambiarFiltro(filtro: FiltroPrestamos): void {
    this.filtro.set(filtro);
    this.prestamoRenovacion.set(null);
  }

  errorRegistro(campo: 'usuarioId' | 'libroId' | 'duracionDias'): string | null {
    return mensajeDeValidacion(this.formRegistro.controls[campo]);
  }

  // POST /api/admin/usuarios/{id}/prestamos
  registrarPresencial(): void {
    if (this.formRegistro.invalid) {
      this.formRegistro.markAllAsTouched();
      return;
    }

    const { usuarioId, libroId, duracionDias } = this.formRegistro.getRawValue();

    this.procesandoRegistro.set(true);
    this.limpiarError();

    this.prestamosApi
      .registrarPresencial(usuarioId!, {
        libroId: libroId!,
        duracionDias,
      })
      .pipe(finalize(() => this.procesandoRegistro.set(false)))
      .subscribe({
        next: () => {
          this.notificaciones.exito('Préstamo presencial registrado.');

          this.formRegistro.reset({
            usuarioId: null,
            libroId: null,
            duracionDias: DIAS_MINIMOS,
          });

          this.mostrandoRegistro.set(false);
          this.cargar();
        },
        error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
      });
  }

  // La duración total debe superar la actual y no pasar de 30 días
  iniciarRenovacion(prestamo: Prestamo): void {
    const control = this.formRenovacion.controls.duracionTotalDias;

    control.setValidators([
      Validators.required,
      Validators.min(prestamo.duracionDias + 1),
      Validators.max(DIAS_MAXIMOS),
    ]);

    this.formRenovacion.reset({
      duracionTotalDias: prestamo.duracionDias + 1,
    });

    this.error.set(null);
    this.prestamoRenovacion.set(prestamo);
  }

  errorRenovacion(): string | null {
    return mensajeDeValidacion(this.formRenovacion.controls.duracionTotalDias);
  }

  renovar(): void {
    const prestamo = this.prestamoRenovacion();

    if (!prestamo) return;

    if (this.formRenovacion.invalid) {
      this.formRenovacion.markAllAsTouched();
      return;
    }

    this.ejecutar(
      prestamo,
      this.prestamosApi.renovarComoAdmin(prestamo.id, this.formRenovacion.getRawValue()),
      'Préstamo renovado.',
    );
  }

  // POST /api/admin/prestamos/{id}/devolver
  async devolver(prestamo: Prestamo): Promise<void> {
    const confirmado = await this.dialogos.confirmar({
      titulo: 'Registrar devolución',
      mensaje: `¿Deseas registrar la devolución de ` + `"${prestamo.tituloLibro}"?`,
      textoConfirmar: 'Registrar devolución',
    });

    if (!confirmado) return;

    this.ejecutar(prestamo, this.prestamosApi.devolver(prestamo.id), 'Devolución registrada.');
  }

  // DELETE /api/admin/prestamos/{id}
  async anular(prestamo: Prestamo): Promise<void> {
    const confirmado = await this.dialogos.confirmar({
      titulo: 'Anular préstamo',
      mensaje:
        `¿Deseas anular el préstamo de ` +
        `"${prestamo.tituloLibro}"? ` +
        'Esta acción no se puede deshacer.',
      textoConfirmar: 'Anular préstamo',
      variante: 'peligro',
    });

    if (!confirmado) return;

    this.ejecutar(prestamo, this.prestamosApi.anular(prestamo.id), 'Préstamo anulado.');
  }

  private ejecutar(prestamo: Prestamo, peticion: Observable<unknown>, mensajeExito: string): void {
    this.procesandoId.set(prestamo.id);
    this.limpiarError();

    peticion.pipe(finalize(() => this.procesandoId.set(null))).subscribe({
      next: () => {
        this.notificaciones.exito(mensajeExito);
        this.prestamoRenovacion.set(null);
        this.cargar();
      },
      error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
    });
  }

  private limpiarError(): void {
    this.error.set(null);
  }
}
