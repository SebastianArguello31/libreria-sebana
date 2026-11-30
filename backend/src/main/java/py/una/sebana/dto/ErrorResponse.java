package py.una.sebana.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.Map;

/**
 * Formato único de error que devuelve toda la API (400, 401, 403, 404, 409, 500).
 * {@code campos} solo aparece en errores de validación (400) y asocia cada campo inválido
 * con su mensaje, para que el frontend lo muestre debajo del input correspondiente.
 * {@code @JsonInclude(NON_NULL)} omite {@code campos} cuando es null.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErrorResponse(
        Instant timestamp,
        int status,
        String error,
        String mensaje,
        String path,
        Map<String, String> campos
) {
    // Atajo para errores sin detalle por campo.
    public static ErrorResponse of(int status, String error, String mensaje, String path) {
        return new ErrorResponse(Instant.now(), status, error, mensaje, path, null);
    }
}