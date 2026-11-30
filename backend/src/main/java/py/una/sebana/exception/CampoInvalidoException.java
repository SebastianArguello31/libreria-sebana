package py.una.sebana.exception;

/**
 * Error de una regla de negocio asociada a un campo concreto (por ejemplo
 * "La contraseña actual es incorrecta"). Se responde con 400 y el campo en {@code campos},
 * igual que un error de Bean Validation.
 */
public class CampoInvalidoException extends RuntimeException {
    private final String campo;

    public CampoInvalidoException(String campo, String mensaje) {
        super(mensaje);
        this.campo = campo;
    }

    public String getCampo() { return campo; }
}