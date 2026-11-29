import { AbstractControl } from '@angular/forms';

export function mensajeDeValidacion(control: AbstractControl): string | null {
  if (!control.touched || !control.errors) return null;

  if (control.hasError('required')) return 'Este campo es obligatorio.';
  if (control.hasError('email')) return 'El email no tiene un formato válido.';
  if (control.hasError('minlength')) return `Mínimo ${control.getError('minlength').requiredLength} caracteres.`;
  if (control.hasError('maxlength')) return `Máximo ${control.getError('maxlength').requiredLength} caracteres.`;
  return null;
}
