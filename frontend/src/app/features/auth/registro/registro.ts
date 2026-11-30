import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators, } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { erroresDeCampos, mensajeDeError } from '../../../core/utils/errores';
import { mensajeDeValidacion } from '../../../core/utils/validacion';

type Campo = 'email' | 'nombreCompleto' | 'password' | 'passwordRepetida';

// Validador del formulario completo: las dos contraseñas deben coincidir
const passwordsIguales: ValidatorFn = (grupo: AbstractControl): ValidationErrors | null => {
  const password = grupo.get('password')?.value;
  const repetida = grupo.get('passwordRepetida')?.value;
  return password && repetida && password !== repetida ? { noCoinciden: true } : null;
};

// Registro público: crea una cuenta de socio lector
@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: '../login/login.scss',
})
export class Registro {
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  // Errores que devuelve la API por campo (por ejemplo, email repetido)
  private readonly erroresServidor = signal<Partial<Record<Campo, string>>>({});

  readonly form = this.fb.nonNullable.group(
    {
      nombreCompleto: ['', [Validators.required, Validators.maxLength(120)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
      passwordRepetida: ['', Validators.required],
    },
    { validators: passwordsIguales },
  );

  // Al editar cualquier campo se borran los errores que vinieron del servidor
  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.erroresServidor.set({}));
  }

  // Crea la cuenta y, si sale bien, entra directamente al catálogo
  registrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.error.set(null);

    const { email, nombreCompleto, password } = this.form.getRawValue();

    this.auth
      .registrar({ email, nombreCompleto, password })
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: () => this.router.navigateByUrl('/'),
        error: (err: HttpErrorResponse) => {
          // 409: el email ya está registrado
          if (err.status === 409) {
            // Email duplicado: se muestra debajo del campo y no como alerta general
            this.erroresServidor.set({ email: err.error?.mensaje ?? 'Ese email ya está registrado.' });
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
    const local = mensajeDeValidacion(control);
    if (local) return local;

    if (campo === 'passwordRepetida' && control.touched && this.form.hasError('noCoinciden')) {
      return 'Las contraseñas no coinciden.';
    }
    return this.erroresServidor()[campo] ?? null;
  }
}
