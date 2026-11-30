package py.una.sebana;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * Punto de entrada de la API REST de la biblioteca Sebana.
 * {@code @SpringBootApplication} activa la configuración automática y el escaneo de
 * componentes del paquete {@code py.una.sebana}. {@code @ConfigurationPropertiesScan}
 * registra {@link py.una.sebana.config.AppProperties}, que lee la sección {@code app:}
 * de application.yaml.
 */
@SpringBootApplication
@ConfigurationPropertiesScan
public class SebanaApplication {
    // Levanta el servidor embebido (Tomcat) en el puerto 8080
    public static void main(String[] args) {
        SpringApplication.run(SebanaApplication.class, args);
    }
}