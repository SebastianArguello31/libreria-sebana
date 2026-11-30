package py.una.sebana.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/**
 * Renovación de un préstamo. Se envía la duración TOTAL contada desde la fecha original
 * del préstamo (no los días que se agregan). Máximo 30 días en total.
 */
public record PrestamoActualizarRequest(
        @NotNull(message = "La duración total es obligatoria")
        @Min(value = 7, message = "La duración mínima es de 7 días")
        @Max(value = 30, message = "La duración total no puede superar 30 días")
        Integer duracionTotalDias
) { }