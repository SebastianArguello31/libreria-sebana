package py.una.sebana.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record PrestamoCrearRequest(
        @NotNull(message = "El libro es obligatorio")
        @Positive(message = "El libro no es válido")
        Integer libroId,

        @NotNull(message = "La duración es obligatoria")
        @Min(value = 7, message = "La duración mínima es de 7 días")
        @Max(value = 30, message = "La duración máxima es de 30 días")
        Integer duracionDias
) { }