import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import { DIAS_MAXIMOS, DIAS_MINIMOS, ETIQUETA_ESTADO, Prestamo, } from '../../../core/models/prestamo.models';
import { PrestamoService } from '../../../core/services/prestamo.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { ETIQUETA_VENCIMIENTO, vencimientoDe } from '../../../core/utils/prestamos';
import { mensajeDeValidacion } from '../../../core/utils/validacion';

type VistaPrestamos = 'actuales' | 'historial';

// Préstamos del socio lector: actuales e historial, con opción de renovar
@Component({
  selector: 'app-mis-prestamos',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './mis_prestamos.html',
  styleUrl: './mis_prestamos.scss',
})
export class MisPrestamos {
  private readonly prestamosApi = inject(PrestamoService);
  private readonly fb = inject(FormBuilder);

  readonly etiquetaEstado = ETIQUETA_ESTADO;
  readonly etiquetaVencimiento = ETIQUETA_VENCIMIENTO;
  readonly vencimientoDe = vencimientoDe;
  readonly diasMaximos = DIAS_MAXIMOS;

  readonly vista = signal<VistaPrestamos>('actuales');
  readonly actuales = signal<Prestamo[]>([]);
  readonly historial = signal<Prestamo[]>([]);
  // Lista que se muestra según la pestaña elegida
  readonly prestamosVisibles = computed(() =>
    this.vista() === 'actuales' ? this.actuales() : this.historial(),
  );

  readonly cargando = signal(false);
  readonly renovandoId = signal<number | null>(null);
  readonly prestamoSeleccionado = signal<Prestamo | null>(null);
  readonly error = signal<string | null>(null);
  readonly aviso = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    duracionTotalDias: [DIAS_MINIMOS],
  });

  constructor() {
    this.cargar();
  }

  // Pide las dos listas a la vez y espera a que lleguen ambas (forkJoin)
  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    forkJoin({
      actuales: this.prestamosApi.listarMisActuales(),
      historial: this.prestamosApi.listarMiHistorial(),
    })
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: ({ actuales, historial }) => {
          this.actuales.set(actuales);
          this.historial.set(historial);
        },
        error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
      });
  }

  cambiarVista(vista: VistaPrestamos): void {
    this.vista.set(vista);
    this.error.set(null);
    this.aviso.set(null);
    this.prestamoSeleccionado.set(null);
  }

  // La nueva duración total debe superar la actual y no pasar de 30 días.
  iniciarRenovacion(prestamo: Prestamo): void {
    const control = this.form.controls.duracionTotalDias;
    control.setValidators([
      Validators.required,
      Validators.min(prestamo.duracionDias + 1),
      Validators.max(DIAS_MAXIMOS),
    ]);
    this.form.reset({ duracionTotalDias: prestamo.duracionDias + 1 });

    this.error.set(null);
    this.aviso.set(null);
    this.prestamoSeleccionado.set(prestamo);
  }

  errorDuracion(): string | null {
    return mensajeDeValidacion(this.form.controls.duracionTotalDias);
  }

  // PUT /api/prestamos/{id}/renovar
  renovar(): void {
    const prestamo = this.prestamoSeleccionado();
    if (!prestamo) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.renovandoId.set(prestamo.id);
    this.error.set(null);

    this.prestamosApi
      .renovarMio(prestamo.id, this.form.getRawValue())
      .pipe(finalize(() => this.renovandoId.set(null)))
      .subscribe({
        next: () => {
          this.aviso.set('Préstamo renovado.');
          this.prestamoSeleccionado.set(null);
          this.cargar();
        },
        error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
      });
  }
}
