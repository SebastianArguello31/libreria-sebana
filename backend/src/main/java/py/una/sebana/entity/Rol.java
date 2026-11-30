package py.una.sebana.entity;

import jakarta.persistence.*;

/**
 * Entidad JPA de la tabla {@code roles}. Hay dos filas fijas, insertadas por la migración V1:
 * ADMIN (bibliotecario) y USUARIO (socio lector). Relación 1:N con {@link Usuario}.
 */
@Entity
@Table(name = "roles")
public class Rol {
    // Nombres de los roles como constantes para no repetir texto en el código
    public static final String ADMIN = "ADMIN";
    public static final String USUARIO = "USUARIO";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true, length = 30)
    private String nombre;

    @Column(length = 120)
    private String descripcion;

    protected Rol() {
        // JPA exige un constructor sin argumentos para instanciar la entidad al leerla de la BD
    }

    public Integer getId() { return id; }
    public String getNombre() { return nombre; }
    public String getDescripcion() { return descripcion; }
}