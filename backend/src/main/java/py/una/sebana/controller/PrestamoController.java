package py.una.sebana.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import py.una.sebana.dto.PrestamoActualizarRequest;
import py.una.sebana.dto.PrestamoCrearRequest;
import py.una.sebana.dto.PrestamoResponse;
import py.una.sebana.service.PrestamoService;

import java.util.List;

/**
 * Endpoints de préstamos.
 *   - /api/prestamos/...: el usuario autenticado gestiona sus propios préstamos.
 *     El usuario se identifica por el email del token, nunca por un id enviado
 *     por el cliente, así nadie puede operar sobre préstamos ajenos.
 *   - /api/admin/...: gestión completa, solo para administradores.
 */
@RestController
@RequestMapping("/api")
@Tag(name = "Préstamos", description = "Préstamos del lector autenticado y gestión administrativa")
public class PrestamoController {
    private final PrestamoService prestamoService;

    public PrestamoController(PrestamoService prestamoService) {
        this.prestamoService = prestamoService;
    }

    // Rutas para que el usuario autenticado gestione sus préstamos

    // POST /api/prestamos -> 201 con el préstamo creado para el usuario del token.
    @PostMapping("/prestamos")
    @Operation(summary = "Solicitar un préstamo", description = "El lector toma un ejemplar por 7 a 30 días. Devuelve 201, o 409 si no hay stock.")
    @PreAuthorize("hasAnyRole('ADMIN', 'USUARIO')")
    public ResponseEntity<PrestamoResponse> crearMiPrestamo(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody PrestamoCrearRequest request
    ) {
        PrestamoResponse respuesta =
                prestamoService.crearParaUsuario(jwt.getSubject(), request);

        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }

    // GET -> préstamos en estado PRESTADO del usuario autenticado.
    @GetMapping("/prestamos/mios/actuales")
    @Operation(summary = "Mis préstamos activos")
    @PreAuthorize("hasAnyRole('ADMIN', 'USUARIO')")
    public List<PrestamoResponse> listarMisPrestamosActuales(
            @AuthenticationPrincipal Jwt jwt
    ) {
        return prestamoService.listarMisActuales(jwt.getSubject());
    }

    // GET -> préstamos DEVUELTOS o ANULADOS del usuario autenticado.
    @GetMapping("/prestamos/mios/historial")
    @Operation(summary = "Mi historial", description = "Préstamos devueltos o anulados.")
    @PreAuthorize("hasAnyRole('ADMIN', 'USUARIO')")
    public List<PrestamoResponse> listarMiHistorial(
            @AuthenticationPrincipal Jwt jwt
    ) {
        return prestamoService.listarMiHistorial(jwt.getSubject());
    }

    // PUT -> renueva un préstamo propio; 403 si el préstamo es de otra persona.
    @PutMapping("/prestamos/{prestamoId}/renovar")
    @Operation(summary = "Renovar mi préstamo", description = "La duración total debe superar la actual y no pasar de 30 días.")
    @PreAuthorize("hasAnyRole('ADMIN', 'USUARIO')")
    public PrestamoResponse renovarMiPrestamo(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Integer prestamoId,
            @Valid @RequestBody PrestamoActualizarRequest request
    ) {
        return prestamoService.renovarMio(
                jwt.getSubject(),
                prestamoId,
                request
        );
    }

    // Rutas administrativas

    // GET -> todos los préstamos, del más reciente al más antiguo.
    @GetMapping("/admin/prestamos")
    @Operation(summary = "Listar todos los préstamos")
    @PreAuthorize("hasRole('ADMIN')")
    public List<PrestamoResponse> listarTodos() {
        return prestamoService.listar();
    }

    // GET -> un préstamo por id, o 404.
    @GetMapping("/admin/prestamos/{prestamoId}")
    @Operation(summary = "Obtener préstamo")
    @PreAuthorize("hasRole('ADMIN')")
    public PrestamoResponse obtener(
            @PathVariable Integer prestamoId
    ) {
        return prestamoService.obtener(prestamoId);
    }

    // POST -> 201: el administrador registra un préstamo presencial para un lector.
    @PostMapping("/admin/usuarios/{usuarioId}/prestamos")
    @Operation(summary = "Registrar préstamo presencial", description = "El administrador presta un libro a un lector. Devuelve 201.")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PrestamoResponse> registrarPresencial(
            @PathVariable Integer usuarioId,
            @Valid @RequestBody PrestamoCrearRequest request
    ) {
        PrestamoResponse respuesta =
                prestamoService.crearParaAdmin(usuarioId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }

    // PUT -> renovación hecha por el administrador (sin controlar el dueño).
    @PutMapping("/admin/prestamos/{prestamoId}/renovar")
    @Operation(summary = "Renovar préstamo (admin)")
    @PreAuthorize("hasRole('ADMIN')")
    public PrestamoResponse renovarComoAdmin(
            @PathVariable Integer prestamoId,
            @Valid @RequestBody PrestamoActualizarRequest request
    ) {
        return prestamoService.renovarComoAdmin(prestamoId, request);
    }

    // POST -> registra la devolución (estado DEVUELTO) y devuelve el ejemplar al stock.
    @PostMapping("/admin/prestamos/{prestamoId}/devolver")
    @Operation(summary = "Registrar devolución", description = "Marca el préstamo como DEVUELTO y repone el stock.")
    @PreAuthorize("hasRole('ADMIN')")
    public PrestamoResponse devolver(
            @PathVariable Integer prestamoId
    ) {
        return prestamoService.devolver(prestamoId);
    }

    // DELETE -> 204: anula el préstamo (estado ANULADO) y repone el stock.
    // Baja lógica: el registro queda en el historial.
    @DeleteMapping("/admin/prestamos/{prestamoId}")
    @Operation(summary = "Anular préstamo", description = "Baja lógica: estado ANULADO y repone el stock. Devuelve 204.")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> anular(
            @PathVariable Integer prestamoId
    ) {
        prestamoService.anular(prestamoId);
        return ResponseEntity.noContent().build();
    }
}