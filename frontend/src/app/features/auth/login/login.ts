import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { mensajeDeError } from '../../../core/utils/errores';
import { mensajeDeValidacion } from '../../../core/utils/validacion';

// Pantalla de inicio de sesión
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  // Ruta a la que se vuelve después del login (?returnUrl=...)
  readonly returnUrl = input<string>();

  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  // Formulario reactivo con las mismas validaciones que el backend
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    password: ['', [Validators.required, Validators.maxLength(72)]],
  });

  // Envía las credenciales; si son correctas, navega al destino
  ingresar(): void {
    if (this.form.invalid) {
      // Muestra los errores de todos los campos
      this.form.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.error.set(null);

    this.auth
      .login(this.form.getRawValue())
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: () => this.router.navigateByUrl(this.destinoSeguro()),
        error: (err: HttpErrorResponse) => this.error.set(mensajeDeError(err)),
      });
  }

  // Mensaje de error del campo (o null si está bien)
  errorDe(campo: 'email' | 'password'): string | null {
    return mensajeDeValidacion(this.form.controls[campo]);
  }

  private destinoSeguro(): string {
    const url = this.returnUrl();
    // Solo rutas internas: evita redirecciones a otro sitio con ?returnUrl=//sitio-malicioso.com
    return url && url.startsWith('/') && !url.startsWith('//') ? url : '/';
  }
}
