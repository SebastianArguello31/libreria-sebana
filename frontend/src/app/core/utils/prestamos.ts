import { Prestamo } from '../models/prestamo.models';

export type Vencimiento = 'vencido' | 'por-vencer' | null;

const DIAS_AVISO = 3;
const UN_DIA_MS = 24 * 60 * 60 * 1000;

// Indica si un préstamo activo está vencido o vence en los próximos 3 días.
// Las fechas llegan como 'yyyy-MM-dd', por eso se comparan en UTC.
export function vencimientoDe(prestamo: Prestamo): Vencimiento {
  if (prestamo.estado !== 'PRESTADO') return null;

  const hoy = new Date();
  const hoyUtc = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const vence = Date.parse(prestamo.fechaVencimiento);
  const diasRestantes = Math.round((vence - hoyUtc) / UN_DIA_MS);

  if (diasRestantes < 0) return 'vencido';
  if (diasRestantes <= DIAS_AVISO) return 'por-vencer';
  return null;
}

export const ETIQUETA_VENCIMIENTO: Record<'vencido' | 'por-vencer', string> = {
  vencido: 'Vencido',
  'por-vencer': 'Vence pronto',
};
