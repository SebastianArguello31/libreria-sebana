package py.una.sebana.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import py.una.sebana.security.JsonSecurityErrorHandler;
import py.una.sebana.security.JwtConfig;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.userdetails.UserDetailsService;

import java.util.List;

/**
 * Configuración de Spring Security.
 * La API es <b>stateless</b>: no usa sesiones ni cookies. Cada petición trae un JWT en la
 * cabecera {@code Authorization: Bearer <token>}, que se valida como "resource server" de
 * OAuth2. {@code @EnableMethodSecurity} habilita {@code @PreAuthorize} en los controllers
 * para restringir endpoints por rol.
 */
@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    // Cadena de filtros de seguridad: qué rutas son públicas y cuáles requieren token.
    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, JsonSecurityErrorHandler errorHandler) throws Exception {
        http
                // CSRF no aplica: no hay cookies de sesión, el token viaja en una cabecera
                .csrf(AbstractHttpConfigurer::disable)
                // Usa el bean corsConfigurationSource definido más abajo
                .cors(Customizer.withDefaults())
                // Sin sesión en el servidor: cada petición se autentica con su propio token
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Rutas públicas: login, registro, documentación y catálogo
                        .requestMatchers(HttpMethod.POST, "/api/auth/login", "/api/auth/registro").permitAll()
                        .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                        .requestMatchers("/error").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/libros", "/api/libros/*").permitAll()
                        // Todo lo demás exige un token válido; el rol se controla con @PreAuthorize
                        .anyRequest().authenticated()
                )
                // Valida el JWT de cada petición y convierte el claim "roles" en autoridades
                .oauth2ResourceServer(oauth -> oauth
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter()))
                        .authenticationEntryPoint(errorHandler)
                )
                // 401 y 403 se responden en JSON con el mismo formato que el resto de errores
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(errorHandler)
                        .accessDeniedHandler(errorHandler)
                );

        return http.build();
    }

    // Toma el claim "roles" del token (por ejemplo ["ADMIN"]) y le agrega el prefijo "ROLE_", que es lo que espera {@code hasRole('ADMIN')}.
    private JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter authorities = new JwtGrantedAuthoritiesConverter();
        authorities.setAuthoritiesClaimName(JwtConfig.CLAIM_ROLES);
        authorities.setAuthorityPrefix("ROLE_");

        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(authorities);
        return converter;
    }

    // CORS: solo se acepta el origen del frontend configurado en CORS_ORIGIN
    // (por defecto http://localhost:4200). No se usa "*".
    @Bean
    CorsConfigurationSource corsConfigurationSource(AppProperties props) {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(props.cors().allowedOrigin()));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return source;
    }

    // Hash de contraseñas con BCrypt (incluye sal aleatoria y es lento a propósito).
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * Autentica email y contraseña en el login: busca al usuario con
     * {@link py.una.sebana.security.UsuarioDetailsService} y compara la contraseña con BCrypt.
     */
    @Bean
    AuthenticationManager authenticationManager(UserDetailsService userDetailsService, PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder);
        return new ProviderManager(provider);
    }
}