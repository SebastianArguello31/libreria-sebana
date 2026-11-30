package py.una.sebana.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Datos de entrada para crear o editar un libro (POST y PUT).
 * Las anotaciones de Bean Validation se verifican con {@code @Valid} en el controller.
 * Si alguna falla, GlobalExceptionHandler responde 400 con el mensaje de cada campo.
 * Solo título, autor y stock son obligatorios.
 */
public record LibroRequest(
        @NotBlank(message = "El título es obligatorio")
        @Size(max = 200, message = "El título no puede superar 200 caracteres")
        String titulo,

        @NotBlank(message = "El autor es obligatorio")
        @Size(max = 150, message = "El autor no puede superar 150 caracteres")
        String autor,

        @Size(max = 20, message = "El ISBN no puede superar 20 caracteres")
        String isbn,

        @Size(max = 120, message = "La editorial no puede superar 120 caracteres")
        String editorial,

        @Min(value = 1, message = "El año de publicación debe ser mayor a 0")
        @Max(value = Short.MAX_VALUE, message = "El año de publicación no es válido")
        Short anioPublicacion,

        @Size(max = 5000, message = "La descripción no puede superar 5000 caracteres")
        String descripcion,

        // stock = ejemplares disponibles para prestar en este momento
        @NotNull(message = "El stock es obligatorio")
        @Min(value = 0, message = "El stock no puede ser negativo")
        Integer stock
) { }