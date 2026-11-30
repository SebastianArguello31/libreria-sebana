// Tipos y constantes de préstamos
export type EstadoPrestamo = 'PRESTADO' | 'DEVUELTO' | 'ANULADO';

export interface Prestamo {
  id: number;
  usuarioId: number;
  nombreUsuario: string;
  emailUsuario: string;
  libroId: number;
  tituloLibro: string;
  isbnLibro: string | null;
  duracionDias: number;
  fechaPrestamo: string;
  fechaVencimiento: string;
  fechaDevolucion: string | null;
  estado: EstadoPrestamo;
  creadoEn: string;
}

export interface PrestamoCrear {
  libroId: number;
  duracionDias: number;
}

export interface PrestamoRenovar {
  duracionTotalDias: number;
}

// Texto que se muestra en pantalla para cada estado
export const ETIQUETA_ESTADO: Record<EstadoPrestamo, string> = {
  PRESTADO: 'En préstamo',
  DEVUELTO: 'Devuelto',
  ANULADO: 'Anulado',
};

// Duración mínima y máxima de un préstamo, igual que en el backend.
export const DIAS_MINIMOS = 7;
export const DIAS_MAXIMOS = 30;
