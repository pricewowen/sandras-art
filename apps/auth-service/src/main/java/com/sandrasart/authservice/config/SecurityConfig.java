package com.sandrasart.authservice.config;

import com.sandrasart.authservice.repository.AdminRepository;
import com.sandrasart.authservice.repository.CustomerRepository;
import com.sandrasart.authservice.security.DatabaseAccountStatusChecker;
import com.sandrasart.security.AccountStatusChecker;
import com.sandrasart.security.CachingAccountStatusChecker;
import com.sandrasart.security.JwtAuthFilter;
import com.sandrasart.security.JwtTokenService;
import com.sandrasart.security.JwtValidator;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.http.HttpMethod;

// Security config for auth-service. Wires JWT issue and validate beans, BCrypt, and route matchers.
// Public auth hops need no Bearer. Desk CRUD and /auth/me need a valid JWT plus role where noted.
// Live enabled checks run in JwtAuthFilter via CachingAccountStatusChecker over the DB checker.
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    // Signs JWTs after login, email verify, and confirmed email change.
    // Secret and lifetime come from app.jwt.secret and app.jwt.expiration-ms.
    @Bean
    public JwtTokenService jwtTokenService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-ms}") long expirationMs) {
        return new JwtTokenService(secret, expirationMs);
    }

    // Parses and verifies Bearer JWTs on protected requests.
    // Same secret as JwtTokenService so tokens issued here validate here.
    @Bean
    public JwtValidator jwtValidator(@Value("${app.jwt.secret}") String secret) {
        return new JwtValidator(secret);
    }

    // Live enabled check against admin and customer tables in auth_db.
    // CachingAccountStatusChecker wraps the DB checker with a 30 second TTL.
    // JwtAuthFilter calls this after signature validation so soft-disabled accounts fail fast.
    @Bean
    public AccountStatusChecker accountStatusChecker(
            AdminRepository adminRepository,
            CustomerRepository customerRepository) {
        return new CachingAccountStatusChecker(
                new DatabaseAccountStatusChecker(adminRepository, customerRepository),
                30_000L);
    }

    // Runs before UsernamePasswordAuthenticationFilter on every request.
    // Reads Authorization Bearer token, then validates JWT, then checks account enabled.
    @Bean
    public JwtAuthFilter jwtAuthFilter(
            JwtValidator jwtValidator,
            AccountStatusChecker accountStatusChecker) {
        return new JwtAuthFilter(jwtValidator, accountStatusChecker);
    }

    // BCrypt hasher shared by AuthController and AdminService for register, login match, and resets.
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Stateless filter chain. No server sessions. JWT is the only auth state.
    @Bean
    public SecurityFilterChain filterChain(
            HttpSecurity http,
            JwtAuthFilter jwtAuthFilter,
            @Value("${app.swagger.enabled:false}") boolean swaggerEnabled) throws Exception {
        http
                // CSRF off because clients send JWT headers, not cookie sessions.
                .csrf(csrf -> csrf.disable())
                // Never create an HttpSession. Each request stands alone with its Bearer token.
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex
                        // Missing or bad JWT becomes 401 JSON in ApiResponse shape.
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"success\":false,\"data\":null,\"message\":\"You do not have permission to do that. Sign in and try again.\"}");
                        })
                        // Authenticated but wrong role becomes 403 JSON.
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"success\":false,\"data\":null,\"message\":\"Forbidden. Insufficient role\"}");
                        })
                )
                .authorizeHttpRequests(auth -> {
                    // Public auth hops. No Bearer required.
                    // Includes signup, login, password reset, email verify, and internal account-status.
                    auth.requestMatchers(
                            "/health",
                            "/auth/login",
                            "/auth/register",
                            "/auth/forgot-password",
                            "/auth/reset-password",
                            "/auth/confirm-email-change",
                            "/auth/verify-email",
                            "/auth/resend-verification",
                            "/auth/internal/account-status",
                            "/auth/internal/ai-settings",
                            "/auth/internal/instagram-settings"
                    ).permitAll();
                    // Swagger UI only when app.swagger.enabled is true.
                    if (swaggerEnabled) {
                        auth.requestMatchers(
                                "/swagger-ui.html",
                                "/swagger-ui/**",
                                "/api-docs/**"
                        ).permitAll();
                    }
                    // Staff CRUD requires SUPER_ADMIN. Customer directory is any desk admin.
                    auth.requestMatchers("/admin/users", "/admin/users/**").hasRole("SUPER_ADMIN");
                    auth.requestMatchers("/admin/customers", "/admin/customers/**")
                            .hasAnyRole("ADMIN", "SUPER_ADMIN");
                    // Studio settings (AI + Instagram) is SUPER_ADMIN only.
                    auth.requestMatchers(HttpMethod.GET, "/admin/settings", "/admin/settings/**")
                            .hasAnyRole("ADMIN", "SUPER_ADMIN");
                    auth.requestMatchers(HttpMethod.PATCH, "/admin/settings", "/admin/settings/**")
                            .hasRole("SUPER_ADMIN");        
                    // Everything else needs a valid JWT (for example /auth/me and password change).
                    auth.anyRequest().authenticated();
                })
                // Block anonymous principal so missing JWT is 401, not an empty anonymous user.
                .anonymous(anonymous -> anonymous.disable())
                // JWT filter runs first, then Spring role checks on the SecurityContext it sets.
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}