package py.una.sebana.exception;

/** El recurso pedido no existe (usuario, libro o préstamo). Se responde con 404 Not Found. */
public class RecursoNoEncontradoException extends RuntimeException {
    public RecursoNoEncontradoException(String mensaje) {
        super(mensaje);
    }
}