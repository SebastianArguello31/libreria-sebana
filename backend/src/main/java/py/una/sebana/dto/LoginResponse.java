package py.una.sebana.dto;

import java.time.Instant;

/**
 * Respuesta del login y del registro: el JWT, su tipo ("Bearer"), cuándo vence y los datos
 * del usuario, para que el frontend sepa su rol sin hacer otra petición.
 */
public record LoginResponse(
        String token,
        String tipo,
        Instant expiraEn,
        UsuarioResponse usuario
) { }