import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators, } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { erroresDeCampos, mensajeDeError } from '../../../core/utils/errores';

type Campo = 'email' | 'nombreCompleto' | 'password' | 'passwordRepetida';

const passwordsIguales: ValidatorFn = (grupo: AbstractControl): ValidationErrors | null => {
  const password = grupo.get('password')?.value;
  const repetida = grupo.get('passwordRepetida')?.value;
  return password && repetida && password !== repetida ? { noCoinciden: true } : null;
};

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

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.erroresServidor.set({}));
  }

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

  errorDe(campo: Campo): string | null {
    const control = this.form.controls[campo];
    if (control.touched && control.errors) {
      if (control.hasError('required')) return 'Este campo es obligatorio.';
      if (control.hasError('email')) return 'El email no tiene un formato válido.';
      if (control.hasError('minlength')) return `Mínimo ${control.getError('minlength').requiredLength} caracteres.`;
      if (control.hasError('maxlength')) return `Máximo ${control.getError('maxlength').requiredLength} caracteres.`;
    }
    if (campo === 'passwordRepetida' && control.touched && this.form.hasError('noCoinciden')) {
      return 'Las contraseñas no coinciden.';
    }
    return this.erroresServidor()[campo] ?? null;
  }
}
