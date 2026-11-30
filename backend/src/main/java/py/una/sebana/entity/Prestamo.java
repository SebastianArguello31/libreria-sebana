package py.una.sebana.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;

/**
 * Entidad JPA de la tabla {@code prestamos} (migración V3).
 * Relaciona un {@link Usuario} con un {@link Libro} (dos relaciones N:1). La base también
 * valida las reglas con CHECK: duración entre 7 y 30 días y fechas coherentes con el estado.
 */
@Entity
@Table(name = "prestamos")
public class Prestamo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // LAZY: el usuario se carga solo cuando se lo necesita (evita consultas de más)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "libro_id", nullable = false)
    private Libro libro;

    // Duración total en días desde fechaPrestamo (se actualiza al renovar)
    @Column(name = "duracion_dias", nullable = false)
    private Short duracionDias;

    @Column(name = "fecha_prestamo", nullable = false)
    private LocalDate fechaPrestamo;

    @Column(name = "fecha_vencimiento", nullable = false)
    private LocalDate fechaVencimiento;

    @Column(name = "fecha_devolucion")
    private LocalDate fechaDevolucion;

    // Se guarda el nombre del enum ("PRESTADO") y no su posición, que cambiaría si se reordena
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoPrestamo estado = EstadoPrestamo.PRESTADO;

    @org.hibernate.annotations.Generated
    @Column(name = "creado_en", nullable = false, insertable = false, updatable = false)
    private OffsetDateTime creadoEn;

    protected Prestamo() {
        // Constructor requerido por JPA
    }

    /** Crea un préstamo que empieza hoy y vence dentro de {@code duracionDias} días. */
    public Prestamo(Usuario usuario, Libro libro, int duracionDias) {
        this.usuario = usuario;
        this.libro = libro;
        this.fechaPrestamo = LocalDate.now();
        this.duracionDias = (short) duracionDias;
        this.fechaVencimiento = this.fechaPrestamo.plusDays(duracionDias);
        this.estado = EstadoPrestamo.PRESTADO;
    }

    public Integer getId() { return id; }
    public Usuario getUsuario() { return usuario; }
    public Libro getLibro() { return libro; }
    public Short getDuracionDias() { return duracionDias; }
    public LocalDate getFechaPrestamo() { return fechaPrestamo; }
    public LocalDate getFechaVencimiento() { return fechaVencimiento; }
    public LocalDate getFechaDevolucion() { return fechaDevolucion; }
    public EstadoPrestamo getEstado() { return estado; }
    public OffsetDateTime getCreadoEn() { return creadoEn; }

    /** Extiende el préstamo: la nueva duración se cuenta desde la fecha original. */
    public void renovar(int nuevaDuracionTotalDias) {
        this.duracionDias = (short) nuevaDuracionTotalDias;
        this.fechaVencimiento = this.fechaPrestamo.plusDays(nuevaDuracionTotalDias);
    }

    /** Marca el préstamo como devuelto en la fecha indicada. */
    public void marcarDevuelto(LocalDate fechaDevolucion) {
        this.fechaDevolucion = fechaDevolucion;
        this.estado = EstadoPrestamo.DEVUELTO;
    }

    /** Cancela el préstamo sin borrarlo (queda en el historial). */
    public void anular() {
        this.estado = EstadoPrestamo.ANULADO;
    }
}