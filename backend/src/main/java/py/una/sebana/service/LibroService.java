package py.una.sebana.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import py.una.sebana.dto.LibroRequest;
import py.una.sebana.dto.LibroResponse;
import py.una.sebana.entity.Libro;
import py.una.sebana.exception.ConflictoException;
import py.una.sebana.exception.RecursoNoEncontradoException;
import py.una.sebana.repository.LibroRepository;

import java.util.List;

@Service
public class LibroService {
    private final LibroRepository libroRepository;

    public LibroService(LibroRepository libroRepository) {
        this.libroRepository = libroRepository;
    }

    // ---------- Catálogo público ----------

    @Transactional(readOnly = true)
    public List<LibroResponse> listarActivos() {
        return libroRepository.findAllByActivoTrueOrderByTituloAsc()
                .stream()
                .map(LibroResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public LibroResponse obtenerActivo(Integer id) {
        return libroRepository.findByIdAndActivoTrue(id)
                .map(LibroResponse::from)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No se encontró el libro con ID " + id));
    }

    // ---------- Administración ----------

    @Transactional(readOnly = true)
    public List<LibroResponse> listar() {
        return libroRepository.findAllByOrderByTituloAsc()
                .stream()
                .map(LibroResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public LibroResponse obtener(Integer id) {
        return LibroResponse.from(buscarLibro(id));
    }

    @Transactional
    public LibroResponse crear(LibroRequest request) {
        String isbn = normalizarOpcional(request.isbn());
        validarIsbnDisponible(isbn, null);

        Libro libro = new Libro(
                request.titulo().trim(),
                request.autor().trim(),
                isbn,
                normalizarOpcional(request.editorial()),
                request.anioPublicacion(),
                normalizarOpcional(request.descripcion()),
                request.stock()
        );

        return LibroResponse.from(libroRepository.save(libro));
    }

    @Transactional
    public LibroResponse actualizar(Integer id, LibroRequest request) {
        Libro libro = buscarLibro(id);
        String isbn = normalizarOpcional(request.isbn());
        validarIsbnDisponible(isbn, id);

        libro.setTitulo(request.titulo().trim());
        libro.setAutor(request.autor().trim());
        libro.setIsbn(isbn);
        libro.setEditorial(normalizarOpcional(request.editorial()));
        libro.setAnioPublicacion(request.anioPublicacion());
        libro.setDescripcion(normalizarOpcional(request.descripcion()));
        libro.setStock(request.stock());

        // La entidad está administrada por JPA: los cambios se guardan al terminar la transacción
        return LibroResponse.from(libro);
    }
    
    @Transactional
    public void darDeBaja(Integer id) {
        buscarLibro(id).setActivo(false);
    }

    @Transactional
    public LibroResponse cambiarEstado(Integer id, boolean activo) {
        Libro libro = buscarLibro(id);
        libro.setActivo(activo);
        return LibroResponse.from(libro);
    }

    private Libro buscarLibro(Integer id) {
        return libroRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No se encontró el libro con ID " + id));
    }

    private void validarIsbnDisponible(String isbn, Integer idActual) {
        if (isbn == null) {
            return;
        }

        boolean duplicado = idActual == null
                ? libroRepository.existsByIsbn(isbn)
                : libroRepository.existsByIsbnAndIdNot(isbn, idActual);

        if (duplicado) {
            throw new ConflictoException("Ya existe un libro con el ISBN " + isbn);
        }
    }

    private String normalizarOpcional(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return valor.trim();
    }
}