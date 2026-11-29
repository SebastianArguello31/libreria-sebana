package py.una.sebana.dto;

import jakarta.validation.constraints.NotNull;

public record LibroEstadoRequest(
        @NotNull(message = "El estado activo es obligatorio")
        Boolean activo
) {}