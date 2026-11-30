package py.una.sebana.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/**
 * Datos para crear un préstamo: qué libro y por cuántos días (de 7 a 30).
 * El usuario no viene acá: sale del token o de la URL (préstamo presencial).
 */
public record PrestamoCrearRequest(
        @NotNull(message = "El libro es obligatorio")
        @Positive(message = "El libro no es válido")
        Integer libroId,

        @NotNull(message = "La duración es obligatoria")
        @Min(value = 7, message = "La duración mínima es de 7 días")
        @Max(value = 30, message = "La duración máxima es de 30 días")
        Integer duracionDias
) { }