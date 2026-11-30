import { AbstractControl } from '@angular/forms';

// Mensaje en español para el primer error de validación del control (solo si fue tocado).
export function mensajeDeValidacion(control: AbstractControl): string | null {
  if (!control.touched || !control.errors) return null;

  if (control.hasError('required')) return 'Este campo es obligatorio.';
  if (control.hasError('email')) return 'El email no tiene un formato válido.';
  if (control.hasError('minlength')) return `Mínimo ${control.getError('minlength').requiredLength} caracteres.`;
  if (control.hasError('maxlength')) return `Máximo ${control.getError('maxlength').requiredLength} caracteres.`;
  if (control.hasError('min')) return `El valor mínimo es ${control.getError('min').min}.`;
  if (control.hasError('max')) return `El valor máximo es ${control.getError('max').max}.`;
  return null;
}
