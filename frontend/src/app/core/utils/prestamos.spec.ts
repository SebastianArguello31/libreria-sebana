import { Prestamo } from '../models/prestamo.models';
import { vencimientoDe } from './prestamos';

// Crea un préstamo de prueba que vence dentro de "dias" días
function prestamoQueVenceEn(dias: number, estado: Prestamo['estado'] = 'PRESTADO'): Prestamo {
  const hoy = new Date();
  const vence = new Date(Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + dias));
  return {
    id: 1,
    usuarioId: 1,
    nombreUsuario: 'Lector',
    emailUsuario: 'lector@sebana.com',
    libroId: 1,
    tituloLibro: 'Libro',
    isbnLibro: null,
    duracionDias: 7,
    fechaPrestamo: '2026-01-01',
    fechaVencimiento: vence.toISOString().slice(0, 10),
    fechaDevolucion: null,
    estado,
    creadoEn: '2026-01-01T00:00:00Z',
  };
}

// Pruebas del cálculo de vencimientos (npm test)
describe('vencimientoDe', () => {
  it('marca como vencido un préstamo cuya fecha ya pasó', () => {
    expect(vencimientoDe(prestamoQueVenceEn(-1))).toBe('vencido');
  });

  it('avisa cuando faltan 3 días o menos', () => {
    expect(vencimientoDe(prestamoQueVenceEn(0))).toBe('por-vencer');
    expect(vencimientoDe(prestamoQueVenceEn(3))).toBe('por-vencer');
  });

  it('no marca nada si falta más tiempo', () => {
    expect(vencimientoDe(prestamoQueVenceEn(10))).toBeNull();
  });

  it('ignora los préstamos devueltos o anulados', () => {
    expect(vencimientoDe(prestamoQueVenceEn(-5, 'DEVUELTO'))).toBeNull();
  });
});
