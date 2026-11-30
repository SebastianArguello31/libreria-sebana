package py.una.sebana.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import py.una.sebana.dto.LibroResponse;
import py.una.sebana.service.LibroService;

import java.util.List;

/**
 * Catálogo público de libros: no requiere token (ver SecurityConfig).
 * Solo expone libros activos; los dados de baja no aparecen.
 */
@RestController
@RequestMapping("/api/libros")
@SecurityRequirements
@Tag(name = "Catálogo", description = "Consulta pública de libros activos (no requiere token)")
public class LibroCatalogoController {
    private final LibroService libroService;

    public LibroCatalogoController(LibroService libroService) {
        this.libroService = libroService;
    }

    // GET /api/libros -> 200 con los libros activos ordenados por título.
    @GetMapping
    @Operation(summary = "Listar libros del catálogo", description = "Solo libros activos, ordenados por título.")
    public List<LibroResponse> listarActivos() {
        return libroService.listarActivos();
    }

    // GET /api/libros/{id} -> 200 con el detalle, o 404 si no existe o está dado de baja.
    @GetMapping("/{id}")
    @Operation(summary = "Ver detalle de un libro", description = "Devuelve 404 si no existe o fue dado de baja.")
    public LibroResponse obtener(@PathVariable Integer id) {
        return libroService.obtenerActivo(id);
    }
}