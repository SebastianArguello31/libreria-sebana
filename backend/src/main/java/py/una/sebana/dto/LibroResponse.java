package py.una.sebana.dto;

import py.una.sebana.entity.Libro;
import java.time.OffsetDateTime;

/**
 * Datos de un libro que se envían al cliente.
 * Usar un DTO en lugar de la entidad evita exponer detalles de JPA y controla
 * exactamente qué campos salen en el JSON.
 */
public record LibroResponse(
        Integer id,
        String titulo,
        String autor,
        String isbn,
        String editorial,
        Short anioPublicacion,
        String descripcion,
        Integer stock,
        boolean activo,
        OffsetDateTime creadoEn
) {
    // Convierte la entidad en DTO.
    public static LibroResponse from(Libro libro) {
        return new LibroResponse(
                libro.getId(),
                libro.getTitulo(),
                libro.getAutor(),
                libro.getIsbn(),
                libro.getEditorial(),
                libro.getAnioPublicacion(),
                libro.getDescripcion(),
                libro.getStock(),
                libro.isActivo(),
                libro.getCreadoEn()
        );
    }
}