package py.una.sebana.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;

/**
 * Propiedades propias de la aplicación (prefijo {@code app} en application.yaml).
 * Los valores sensibles (secreto JWT, contraseñas iniciales) llegan desde el archivo
 * {@code .env}. Gracias a {@code @Validated}, si falta alguno la aplicación no arranca
 * y muestra qué propiedad está vacía.
 */
@Validated
@ConfigurationProperties(prefix = "app")
public record AppProperties(
        @Valid @NotNull Jwt jwt,
        @Valid @NotNull Cors cors,
        @Valid @NotNull Seed seed
) {

    // Secreto para firmar los tokens (Base64) y tiempo de vida del token.
    public record Jwt(
            @NotBlank String secret,
            @NotNull Duration expiration
    ) { }

    // Único origen autorizado a llamar a la API desde el navegador (el frontend).
    public record Cors(
            @NotBlank String allowedOrigin
    ) { }

    // Contraseñas de los usuarios de prueba que crea {@link DataInitializer}.
    public record Seed(
            @NotBlank String adminPassword,
            @NotBlank String usuarioPassword
    ) { }
}