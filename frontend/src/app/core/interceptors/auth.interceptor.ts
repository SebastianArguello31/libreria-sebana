import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

// Interceptor HTTP: se ejecuta en cada petición que hace la aplicación.
// - Agrega la cabecera "Authorization: Bearer <token>" a las llamadas a nuestra API.
// - Si la API responde 401 (token vencido o inválido), cierra la sesión.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const esNuestraApi = req.url.startsWith(environment.apiUrl);
  // Al login no se le envía token: todavía no existe
  const esLogin = req.url.endsWith('/auth/login');
  const token = esNuestraApi && !esLogin ? auth.getToken() : null;
  const peticion = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  // Deja pasar la respuesta y solo reacciona ante errores
  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && esNuestraApi && !esLogin) {
        auth.logout();
      }
      return throwError(() => error);
    }),
  );
};
