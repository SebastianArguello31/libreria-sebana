package py.una.sebana.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import py.una.sebana.entity.Usuario;

import java.util.Optional;

/**
 * Acceso a datos de usuarios. Extiende {@code JpaSpecificationExecutor} para armar
 * filtros dinámicos con {@link UsuarioSpecs}.
 */
public interface UsuarioRepository extends JpaRepository<Usuario, Integer>, JpaSpecificationExecutor<Usuario> {
    // Traen el rol en la misma consulta porque casi siempre se necesita (respuesta y seguridad)
    @EntityGraph(attributePaths = "rol")
    Optional<Usuario> findByEmail(String email);

    @EntityGraph(attributePaths = "rol")
    Optional<Usuario> findById(Integer id);

    @EntityGraph(attributePaths = "rol")
    Page<Usuario> findAll(Specification<Usuario> spec, Pageable pageable);

    boolean existsByEmail(String email);

    boolean existsByEmailAndIdNot(String email, Integer id);

    // Cuenta administradores activos: no se permite dejar el sistema sin ninguno
    long countByRol_NombreAndActivoTrue(String nombreRol);
}