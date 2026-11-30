import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { debounceTime, finalize } from 'rxjs';
import { Rol, Usuario } from '../../../core/models/auth.models';
import { Pagina } from '../../../core/models/pagina.models';
import { ETIQUETA_ROL } from '../../../core/models/usuario.models';
import { AuthService } from '../../../core/services/auth.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { mensajeDeValidacion } from '../../../core/utils/validacion';

// Cantidad de usuarios por página
const TAMANIO_PAGINA = 10;

// Listado de usuarios con filtros, paginación del servidor y acciones por fila
@Component({
  selector: 'app-usuarios-lista',
  imports: [ReactiveFormsModule, DatePipe, RouterLink],
  templateUrl: './usuarios-lista.html',
  styleUrl: './usuarios-lista.scss',
})
export class UsuariosLista {
  private readonly usuarios = inject(UsuarioService);
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);

  readonly etiquetaRol = ETIQUETA_ROL;
  readonly idActual = computed(() => this.auth.usuario()?.id);
  readonly resultado = signal<Pagina<Usuario> | null>(null);
  readonly pagina = signal(0);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly aviso = signal<string | null>(history.state?.mensaje ?? null);
  readonly procesando = signal<number | null>(null);

  // Filtros: se envían al backend, que devuelve la página ya filtrada
  readonly filtros = this.fb.nonNullable.group({
    texto: [''],
    rol: this.fb.nonNullable.control<Rol | ''>(''),
    activo: this.fb.nonNullable.control<'' | 'true' | 'false'>(''),
  });

  // Diálogo para restablecer la contraseña
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogoPassword');
  readonly usuarioPassword = signal<Usuario | null>(null);
  readonly errorPassword = signal<string | null>(null);
  readonly passwordForm = this.fb.nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
  });

  constructor() {
    // Al cambiar un filtro se vuelve a la primera página (debounce para no consultar por cada tecla)
    this.filtros.valueChanges
      .pipe(debounceTime(300), takeUntilDestroyed())
      .subscribe(() => this.irAPagina(0));

    this.cargar();
  }

  // GET /api/usuarios con los filtros y la página actual
  cargar(): void {
    const { texto, rol, activo } = this.filtros.getRawValue();

    this.cargando.set(true);
    this.error.set(null);

    this.usuarios
      .listar({
        texto,
        rol,
        activo: activo === '' ? null : activo === 'true',
        page: this.pagina(),
        size: TAMANIO_PAGINA,
        sort: 'nombreCompleto,asc',
      })
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (res) => this.resultado.set(res),
        error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
      });
  }

  // Cambia de página y vuelve a consultar
  irAPagina(numero: number): void {
    this.pagina.set(numero);
    this.cargar();
  }

  // "Ana Pérez" → "AP" (avatar de la tabla)
  iniciales(nombre: string): string {
    return nombre.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  }

  // Activa o desactiva la cuenta; desactivar pide confirmación
  cambiarEstado(u: Usuario): void {
    const activar = !u.activo;
    if (!activar && !confirm(`¿Desactivar a ${u.nombreCompleto}? No va a poder iniciar sesión.`)) {
      return;
    }

    this.procesando.set(u.id);
    this.aviso.set(null);
    this.error.set(null);

    this.usuarios
      .cambiarEstado(u.id, activar)
      .pipe(finalize(() => this.procesando.set(null)))
      .subscribe({
        next: () => {
          this.aviso.set(`${u.nombreCompleto} fue ${activar ? 'activado' : 'desactivado'}.`);
          this.cargar();
        },
        error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
      });
  }

  // Abre el diálogo nativo <dialog> para restablecer la contraseña
  abrirPassword(u: Usuario): void {
    this.usuarioPassword.set(u);
    this.passwordForm.reset();
    this.errorPassword.set(null);
    this.dialogo().nativeElement.showModal();
  }

  cerrarPassword(): void {
    this.dialogo().nativeElement.close();
  }

  errorDePassword(): string | null {
    return mensajeDeValidacion(this.passwordForm.controls.password);
  }

  // PUT /api/usuarios/{id}/password
  guardarPassword(): void {
    const u = this.usuarioPassword();
    if (!u) return;
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.procesando.set(u.id);
    this.errorPassword.set(null);

    this.usuarios
      .restablecerPassword(u.id, this.passwordForm.getRawValue().password)
      .pipe(finalize(() => this.procesando.set(null)))
      .subscribe({
        next: () => {
          this.cerrarPassword();
          this.aviso.set(`Contraseña de ${u.nombreCompleto} restablecida.`);
        },
        error: (err: HttpErrorResponse) => this.errorPassword.set(mensajeDeError(err)),
      });
  }
}
