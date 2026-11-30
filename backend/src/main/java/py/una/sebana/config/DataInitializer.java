package py.una.sebana.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import py.una.sebana.entity.Rol;
import py.una.sebana.entity.Usuario;
import py.una.sebana.repository.RolRepository;
import py.una.sebana.repository.UsuarioRepository;

/**
 * Crea los usuarios de prueba (un administrador y un lector) al iniciar la aplicación.
 * Implementa {@link CommandLineRunner}: Spring ejecuta {@link #run} una vez que el contexto
 * está listo y Flyway ya creó las tablas. Si los usuarios ya existen no hace nada, así que
 * se puede reiniciar el backend sin duplicar datos.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties props;

    public DataInitializer(UsuarioRepository usuarioRepository,
                           RolRepository rolRepository,
                           PasswordEncoder passwordEncoder,
                           AppProperties props) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
        this.props = props;
    }

    @Override
    @Transactional
    public void run(String... args) {
        crearSiNoExiste("admin@sebana.com", props.seed().adminPassword(), "Administrador Sebana", Rol.ADMIN);
        crearSiNoExiste("lector@sebana.com", props.seed().usuarioPassword(), "Lector de Prueba", Rol.USUARIO);
    }

    // Crea el usuario solo si su email todavía no está registrado.
    // La contraseña se guarda hasheada con BCrypt, nunca en texto plano.
    private void crearSiNoExiste(String email, String password, String nombreCompleto, String nombreRol) {
        if (usuarioRepository.existsByEmail(email)) {
            return;
        }

        Rol rol = rolRepository.findByNombre(nombreRol)
                .orElseThrow(() -> new IllegalStateException(
                        "No existe el rol " + nombreRol + ". ¿Se aplicó la migración V1?"));

        usuarioRepository.save(new Usuario(email, passwordEncoder.encode(password), nombreCompleto, rol));
        log.info("Usuario inicial creado: {} ({})", email, nombreRol);
    }
}