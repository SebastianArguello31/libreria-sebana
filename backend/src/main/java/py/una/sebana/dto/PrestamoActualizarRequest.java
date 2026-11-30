package py.una.sebana.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record PrestamoActualizarRequest(
        @NotNull(message = "La duración total es obligatoria")
        @Min(value = 7, message = "La duración mínima es de 7 días")
        @Max(value = 30, message = "La duración total no puede superar 30 días")
        Integer duracionTotalDias
) { }