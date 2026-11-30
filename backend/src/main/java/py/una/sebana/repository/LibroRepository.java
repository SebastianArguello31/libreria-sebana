package py.una.sebana.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import py.una.sebana.entity.Libro;

import java.util.List;
import java.util.Optional;

/**
 * Acceso a datos de libros. Spring Data JPA genera la implementación: las consultas
 * se deducen del nombre de cada método (findAllByActivoTrue... → WHERE activo = true).
 */
public interface LibroRepository extends JpaRepository<Libro, Integer> {
    List<Libro> findAllByOrderByTituloAsc();

    boolean existsByIsbn(String isbn);

    boolean existsByIsbnAndIdNot(String isbn, Integer id);

     // Lee el libro bloqueando la fila (SELECT ... FOR UPDATE) hasta que termine la transacción.
     // Evita que dos préstamos simultáneos tomen el último ejemplar disponible.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT l FROM Libro l WHERE l.id = :id")
    Optional<Libro> findByIdForUpdate(@Param("id") Integer id);

    List<Libro> findAllByActivoTrueOrderByTituloAsc();

    Optional<Libro> findByIdAndActivoTrue(Integer id);
}