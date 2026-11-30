import { HttpErrorResponse } from '@angular/common/http';
import { ErrorResponse } from '../models/auth.models';

// Convierte un error HTTP en un mensaje para mostrar al usuario
export function mensajeDeError(err: HttpErrorResponse): string {
  // status 0: no hubo respuesta (el backend está apagado o no se puede conectar)
  if (err.status === 0) {
    return 'No se pudo conectar con el servidor. Verificá que la API esté en ejecución.';
  }
  const body = err.error as ErrorResponse | null;
  if (err.status === 400 && body?.campos) {
    return Object.values(body.campos).join('. ');
  }
  return body?.mensaje ?? 'Ocurrió un error inesperado. Intentá de nuevo.';
}

// Errores de validación por campo (400) para mostrarlos debajo de cada input
export function erroresDeCampos(err: HttpErrorResponse): Record<string, string> {
  return err.status === 400 ? ((err.error as ErrorResponse | null)?.campos ?? {}) : {};
}
