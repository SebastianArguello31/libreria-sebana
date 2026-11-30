package py.una.sebana.dto;

import jakarta.validation.constraints.NotNull;

/** Cuerpo de PATCH /api/usuarios/{id}/estado: {"activo": true | false}. */
public record UsuarioEstadoRequest(
        @NotNull(message = "El campo activo es obligatorio")
        Boolean activo
) { }