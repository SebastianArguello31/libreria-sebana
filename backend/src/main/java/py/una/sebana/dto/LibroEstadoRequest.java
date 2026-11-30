package py.una.sebana.dto;

import jakarta.validation.constraints.NotNull;

/** Cuerpo de PATCH /api/admin/libros/{id}/estado: {"activo": true | false}. */
public record LibroEstadoRequest(
        @NotNull(message = "El estado activo es obligatorio")
        Boolean activo
) {}