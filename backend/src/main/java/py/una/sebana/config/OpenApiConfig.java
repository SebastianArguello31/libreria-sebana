package py.una.sebana.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

/**
 * Configuración de la documentación OpenAPI (Swagger UI en /swagger-ui.html).
 * Declara el esquema de seguridad "bearerAuth" para que en Swagger aparezca el botón
 * "Authorize", donde se pega el JWT obtenido en /api/auth/login. Los endpoints públicos
 * lo desactivan con {@code @SecurityRequirements} vacío.
 */
@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "Sebana API",
                version = "v1",
                description = "API REST del sistema de gestión de préstamos de libros de la biblioteca Sebana"
        ),
        security = @SecurityRequirement(name = OpenApiConfig.BEARER)
)
@SecurityScheme(
        name = OpenApiConfig.BEARER,
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",
        bearerFormat = "JWT"
)
public class OpenApiConfig {
    public static final String BEARER = "bearerAuth";
}