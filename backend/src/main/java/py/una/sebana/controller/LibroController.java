package py.una.sebana.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import py.una.sebana.dto.LibroEstadoRequest;
import py.una.sebana.dto.LibroRequest;
import py.una.sebana.dto.LibroResponse;
import py.una.sebana.service.LibroService;

import java.util.List;

@RestController
@RequestMapping("/api/admin/libros")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Libros (admin)", description = "CRUD de libros (solo administradores)")
public class LibroController {
    private final LibroService libroService;

    public LibroController(LibroService libroService) {
        this.libroService = libroService;
    }

    @GetMapping
    @Operation(summary = "Listar todos los libros", description = "Incluye los dados de baja.")
    public List<LibroResponse> listar() {
        return libroService.listar();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener libro")
    public LibroResponse obtener(@PathVariable Integer id) {
        return libroService.obtener(id);
    }

    @PostMapping
    @Operation(summary = "Crear libro", description = "Devuelve 201. El ISBN, si se envía, no puede repetirse (409).")
    public ResponseEntity<LibroResponse> crear(@Valid @RequestBody LibroRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(libroService.crear(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Editar libro")
    public LibroResponse actualizar(@PathVariable Integer id, @Valid @RequestBody LibroRequest request) {
        return libroService.actualizar(id, request);
    }

    @PatchMapping("/{id}/estado")
    @Operation(summary = "Activar o desactivar libro")
    public LibroResponse cambiarEstado(@PathVariable Integer id, @Valid @RequestBody LibroEstadoRequest request) {
        return libroService.cambiarEstado(id, request.activo());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Dar de baja libro",
            description = "Baja lógica (activo = false) para conservar el historial de préstamos. Devuelve 204.")
    public ResponseEntity<Void> darDeBaja(@PathVariable Integer id) {
        libroService.darDeBaja(id);
        return ResponseEntity.noContent().build();
    }
}