package py.una.sebana.entity;

/**
 * Estados posibles de un préstamo. Se guardan como texto en la columna {@code estado}.
 *   - PRESTADO: el lector tiene el libro.
 *   - DEVUELTO: el libro volvió (tiene fecha de devolución).
 *   - ANULADO: se canceló por error o a pedido; el ejemplar vuelve al stock.
 */
public enum EstadoPrestamo {
    PRESTADO,
    DEVUELTO,
    ANULADO
}