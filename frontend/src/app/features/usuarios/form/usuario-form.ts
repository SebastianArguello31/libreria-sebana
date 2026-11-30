import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Rol, Usuario } from '../../../core/models/auth.models';
import { AuthService } from '../../../core/services/auth.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { erroresDeCampos, mensajeDeError } from '../../../core/utils/errores';
import { mensajeDeValidacion } from '../../../core/utils/validacion';

type Campo = 'email' | 'nombreCompleto' | 'rol' | 'password';

// Tarjetas para elegir el rol
interface OpcionRol {
  valor: Rol;
  titulo: string;
  descripcion: string;
}

// Alta y edición de usuarios
@Component({
  selector: 'app-usuario-form',
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  templateUrl: './usuario-form.html',
  styleUrl: './usuario-form.scss',
})
export class UsuarioForm implements OnInit {
  private readonly usuarios = inject(UsuarioService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);
  // Editarse a sí mismo: no se puede cambiar el email ni el rol
  readonly esUnoMismo = computed(() => this.esEdicion() && Number(this.id()) === this.auth.usuario()?.id);

  readonly opcionesRol: OpcionRol[] = [
    { valor: 'USUARIO', titulo: 'Socio lector', descripcion: 'Consulta el catálogo y sus propios préstamos.' },
    { valor: 'ADMIN', titulo: 'Administrador', descripcion: 'Gestiona usuarios, libros y préstamos.' },
  ];

  readonly usuario = signal<Usuario | null>(null);
  readonly mostrarPassword = signal(false);
  readonly cargando = signal(false);
  readonly cargaFallida = signal(false);
  readonly guardando = signal(false);
  readonly error = signal<string | null>(null);
  private readonly erroresServidor = signal<Partial<Record<Campo, string>>>({});

  // La contraseña solo se pide al crear; en edición se desactiva
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    nombreCompleto: ['', [Validators.required, Validators.maxLength(120)]],
    rol: this.fb.nonNullable.control<Rol>('USUARIO', Validators.required),
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
  });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.erroresServidor.set({}));
  }

  // En edición, carga el usuario y bloquea los campos que no se pueden cambiar
  ngOnInit(): void {
    if (!this.esEdicion()) return;

    this.form.controls.password.disable();
    if (this.esUnoMismo()) {
      this.form.controls.email.disable();
      this.form.controls.rol.disable();
    }

    this.cargando.set(true);
    this.usuarios
      .obtener(Number(this.id()))
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (u) => {
          this.usuario.set(u);
          this.form.patchValue({ email: u.email, nombreCompleto: u.nombreCompleto, rol: u.rol });
        },
        error: (err: HttpErrorResponse) => {
          this.cargaFallida.set(true);
          this.error.set(mensajeDeError(err));
        },
      });
  }

  // Crea (POST) o actualiza (PUT); getRawValue incluye los campos desactivados
  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    this.error.set(null);

    const { email, nombreCompleto, rol, password } = this.form.getRawValue();
    const peticion = this.esEdicion()
      ? this.usuarios.actualizar(Number(this.id()), { email, nombreCompleto, rol })
      : this.usuarios.crear({ email, nombreCompleto, rol, password });

    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () =>
        this.router.navigate(['/admin/usuarios'], {
          state: { mensaje: this.esEdicion() ? 'Usuario actualizado.' : 'Usuario creado.' },
        }),
      error: (err: HttpErrorResponse) => {
        const campos = erroresDeCampos(err);
        this.erroresServidor.set(campos);
        if (Object.keys(campos).length === 0) {
          this.error.set(mensajeDeError(err));
        }
      },
    });
  }

  errorDe(campo: Campo): string | null {
    return mensajeDeValidacion(this.form.controls[campo]) ?? this.erroresServidor()[campo] ?? null;
  }
}
