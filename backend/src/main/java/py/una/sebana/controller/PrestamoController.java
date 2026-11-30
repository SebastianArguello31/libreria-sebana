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

@RestController
@RequestMapping("/api")
@Tag(name = "Préstamos", description = "Préstamos del lector autenticado y gestión administrativa")
public class PrestamoController {
    private final PrestamoService prestamoService;

    public PrestamoController(PrestamoService prestamoService) {
        this.prestamoService = prestamoService;
    }

    // Rutas para que el usuario autenticado gestione sus préstamos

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

    @GetMapping("/prestamos/mios/actuales")
    @Operation(summary = "Mis préstamos activos")
    @PreAuthorize("hasAnyRole('ADMIN', 'USUARIO')")
    public List<PrestamoResponse> listarMisPrestamosActuales(
            @AuthenticationPrincipal Jwt jwt
    ) {
        return prestamoService.listarMisActuales(jwt.getSubject());
    }

    @GetMapping("/prestamos/mios/historial")
    @Operation(summary = "Mi historial", description = "Préstamos devueltos o anulados.")
    @PreAuthorize("hasAnyRole('ADMIN', 'USUARIO')")
    public List<PrestamoResponse> listarMiHistorial(
            @AuthenticationPrincipal Jwt jwt
    ) {
        return prestamoService.listarMiHistorial(jwt.getSubject());
    }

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

    @GetMapping("/admin/prestamos")
    @Operation(summary = "Listar todos los préstamos")
    @PreAuthorize("hasRole('ADMIN')")
    public List<PrestamoResponse> listarTodos() {
        return prestamoService.listar();
    }

    @GetMapping("/admin/prestamos/{prestamoId}")
    @Operation(summary = "Obtener préstamo")
    @PreAuthorize("hasRole('ADMIN')")
    public PrestamoResponse obtener(
            @PathVariable Integer prestamoId
    ) {
        return prestamoService.obtener(prestamoId);
    }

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

    @PutMapping("/admin/prestamos/{prestamoId}/renovar")
    @Operation(summary = "Renovar préstamo (admin)")
    @PreAuthorize("hasRole('ADMIN')")
    public PrestamoResponse renovarComoAdmin(
            @PathVariable Integer prestamoId,
            @Valid @RequestBody PrestamoActualizarRequest request
    ) {
        return prestamoService.renovarComoAdmin(prestamoId, request);
    }

    @PostMapping("/admin/prestamos/{prestamoId}/devolver")
    @Operation(summary = "Registrar devolución", description = "Marca el préstamo como DEVUELTO y repone el stock.")
    @PreAuthorize("hasRole('ADMIN')")
    public PrestamoResponse devolver(
            @PathVariable Integer prestamoId
    ) {
        return prestamoService.devolver(prestamoId);
    }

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