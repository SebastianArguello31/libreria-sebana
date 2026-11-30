package py.una.sebana.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.springframework.data.core.PropertyReferenceException;
import py.una.sebana.dto.ErrorResponse;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Manejo centralizado de errores para todos los controllers.
 * Cada tipo de excepción se traduce a un código HTTP y a un {@link ErrorResponse} con el
 * mismo formato JSON. Así los servicios solo lanzan excepciones y no arman respuestas HTTP.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // 400: falló una anotación de Bean Validation de un DTO con {@code @Valid}.
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> validacion(MethodArgumentNotValidException ex, HttpServletRequest request) {
        Map<String, String> campos = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(error -> campos.putIfAbsent(error.getField(), error.getDefaultMessage()));

        ErrorResponse body = new ErrorResponse(Instant.now(), 400, "Bad Request", "Datos de entrada inválidos", request.getRequestURI(), campos);
        return ResponseEntity.badRequest().body(body);
    }

    // 400: regla de negocio que apunta a un campo concreto.
    @ExceptionHandler(CampoInvalidoException.class)
    public ResponseEntity<ErrorResponse> campoInvalido(CampoInvalidoException ex, HttpServletRequest request) {
        ErrorResponse body = new ErrorResponse(Instant.now(), 400, "Bad Request", "Datos de entrada inválidos",
                request.getRequestURI(), Map.of(ex.getCampo(), ex.getMessage()));
        return ResponseEntity.badRequest().body(body);
    }

    // 400: el cuerpo no es JSON válido o falta.
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> jsonInvalido(HttpServletRequest request) {
        return respuesta(HttpStatus.BAD_REQUEST, "El cuerpo de la petición falta o no es un JSON válido", request);
    }

    // 400: un parámetro de la URL tiene un tipo incorrecto (por ejemplo /libros/abc).
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponse> tipoInvalido(MethodArgumentTypeMismatchException ex, HttpServletRequest request) {
        return respuesta(HttpStatus.BAD_REQUEST, "El parámetro '" + ex.getName() + "' tiene un formato inválido", request);
    }

    // 401: email o contraseña incorrectos, o cuenta desactivada, en el login.
    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ErrorResponse> credencialesInvalidas(HttpServletRequest request) {
        return respuesta(HttpStatus.UNAUTHORIZED, "Email o contraseña incorrectos", request);
    }

    // 403: el usuario está autenticado pero no tiene el rol necesario.
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> accesoDenegado(HttpServletRequest request) {
        return respuesta(HttpStatus.FORBIDDEN, "No tenés permisos para acceder a este recurso", request);
    }

    // 404: no existe el recurso pedido.
    @ExceptionHandler(RecursoNoEncontradoException.class)
    public ResponseEntity<ErrorResponse> noEncontrado(RecursoNoEncontradoException ex, HttpServletRequest request) {
        return respuesta(HttpStatus.NOT_FOUND, ex.getMessage(), request);
    }

    // 409: conflicto con una regla de negocio.
    @ExceptionHandler(ConflictoException.class)
    public ResponseEntity<ErrorResponse> conflictoDeNegocio(ConflictoException ex, HttpServletRequest request) {
        return respuesta(HttpStatus.CONFLICT, ex.getMessage(), request);
    }

    // 404: la ruta no existe en la API.
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ErrorResponse> rutaInexistente(HttpServletRequest request) {
        return respuesta(HttpStatus.NOT_FOUND, "La ruta solicitada no existe", request);
    }

    // 405: la ruta existe pero no acepta ese método HTTP.
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ErrorResponse> metodoNoPermitido(HttpRequestMethodNotSupportedException ex, HttpServletRequest request) {
        return respuesta(HttpStatus.METHOD_NOT_ALLOWED, "Método " + ex.getMethod() + " no permitido en esta ruta", request);
    }

    // 409: la base rechazó la operación por una restricción (UNIQUE, CHECK, clave foránea).
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> conflicto(DataIntegrityViolationException ex, HttpServletRequest request) {
        log.warn("Violación de integridad en {}: {}", request.getRequestURI(), ex.getMostSpecificCause().getMessage());
        return respuesta(HttpStatus.CONFLICT, "La operación viola una restricción de datos (registro duplicado o en uso)", request);
    }

     // 500: cualquier error no previsto. Se registra completo en el log, pero al cliente
     // solo se le envía un mensaje genérico, sin detalles internos.
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> errorInesperado(Exception ex, HttpServletRequest request) {
        log.error("Error no controlado en {} {}", request.getMethod(), request.getRequestURI(), ex);
        return respuesta(HttpStatus.INTERNAL_SERVER_ERROR, "Error interno del servidor", request);
    }

    // Arma la respuesta de error con el formato común.
    private ResponseEntity<ErrorResponse> respuesta(HttpStatus status, String mensaje, HttpServletRequest request) {
        ErrorResponse body = ErrorResponse.of(status.value(), status.getReasonPhrase(), mensaje, request.getRequestURI());
        return ResponseEntity.status(status).body(body);
    }

    // 400: se pidió ordenar por un campo que no existe (?sort=...).
    @ExceptionHandler(PropertyReferenceException.class)
    public ResponseEntity<ErrorResponse> ordenInvalido(PropertyReferenceException ex, HttpServletRequest request) {
        return respuesta(HttpStatus.BAD_REQUEST, "No se puede ordenar por '" + ex.getPropertyName() + "'", request);
    }
}