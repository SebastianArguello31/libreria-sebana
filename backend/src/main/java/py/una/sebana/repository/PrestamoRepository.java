package py.una.sebana.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import py.una.sebana.entity.EstadoPrestamo;
import py.una.sebana.entity.Prestamo;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

/** Acceso a datos de préstamos. */
public interface PrestamoRepository extends JpaRepository<Prestamo, Integer> {
    /**
     * {@code @EntityGraph} trae usuario y libro en la misma consulta (JOIN) y evita el
     * problema N+1: una consulta extra por cada préstamo al armar la respuesta.
     */
    @EntityGraph(attributePaths = {"usuario", "libro"})
    List<Prestamo> findAllByOrderByFechaPrestamoDescIdDesc();

    @EntityGraph(attributePaths = {"usuario", "libro"})
    List<Prestamo> findAllByUsuario_IdAndEstadoOrderByFechaPrestamoDescIdDesc(
            Integer usuarioId,
            EstadoPrestamo estado
    );

    @EntityGraph(attributePaths = {"usuario", "libro"})
    List<Prestamo> findAllByUsuario_IdAndEstadoInOrderByFechaPrestamoDescIdDesc(
            Integer usuarioId,
            Collection<EstadoPrestamo> estados
    );

    // Lee el préstamo bloqueando la fila para que dos operaciones no lo modifiquen a la vez.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Prestamo p WHERE p.id = :id")
    Optional<Prestamo> findByIdForUpdate(@Param("id") Integer id);

     // Fecha de vencimiento más próxima entre los préstamos activos de un libro.
     // Se usa para avisar desde cuándo podría haber un ejemplar libre.
    @Query("""
            SELECT MIN(p.fechaVencimiento)
            FROM Prestamo p
            WHERE p.libro.id = :libroId
              AND p.estado = :estado
            """)
    Optional<LocalDate> buscarProximaFechaDisponible(
            @Param("libroId") Integer libroId,
            @Param("estado") EstadoPrestamo estado
    );
}