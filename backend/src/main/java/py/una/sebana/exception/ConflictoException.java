package py.una.sebana.exception;

/**
 * La petición es válida pero choca con el estado actual de los datos: email o ISBN
 * repetido, libro sin stock, préstamo ya devuelto, etc. Se responde con 409 Conflict.
 */
public class ConflictoException extends RuntimeException {
    public ConflictoException(String mensaje) {
        super(mensaje);
    }
}