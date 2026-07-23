package com.sandrasart.authservice.config;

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

// Security config for auth-service, JWT validation, BCrypt, and route matchers
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    // Builds JwtTokenService used at login and verify-email to sign tokens
    @Bean
    public JwtTokenService jwtTokenService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-ms}") long expirationMs) {
        return new JwtTokenService(secret, expirationMs);
    }

    // Validates Bearer tokens on protected routes
    @Bean
    public JwtValidator jwtValidator(@Value("${app.jwt.secret}") String secret) {
        return new JwtValidator(secret);
    }

    // Servlet filter that runs before username/password auth
    @Bean
    public JwtAuthFilter jwtAuthFilter(JwtValidator jwtValidator) {
        return new JwtAuthFilter(jwtValidator);
    }

    // BCrypt encoder bean for register, login match, and password updates
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Stateless JWT security, public auth routes, role-gated admin routes
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtAuthFilter jwtAuthFilter) throws Exception {
        http
                // REST API, no form CSRF token
                .csrf(csrf -> csrf.disable())
                // No server session, each request carries JWT
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // JSON error bodies match ApiResponse shape
                .exceptionHandling(ex -> ex
                        // Missing or invalid JWT
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"success\":false,\"data\":null,\"message\":\"You do not have permission to do that. Sign in and try again.\"}");
                        })
                        // Valid JWT but wrong role for route
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"success\":false,\"data\":null,\"message\":\"Forbidden. Insufficient role\"}");
                        })
                )
                .authorizeHttpRequests(auth -> auth
                        // Health check for load balancers
                        .requestMatchers("/health", "/auth/login", "/auth/register", "/auth/forgot-password", "/auth/reset-password",
                                // Email verify and change confirm need no JWT
                                "/auth/confirm-email-change", "/auth/verify-email", "/auth/resend-verification",
                                // OpenAPI docs in dev
                                "/swagger-ui.html", "/swagger-ui/**", "/api-docs/**").permitAll()
                        // Super admin CRUD for staff accounts
                        .requestMatchers("/admin/users", "/admin/users/**").hasRole("SUPER_ADMIN")
                        // Super admin list and disable customers
                        .requestMatchers("/admin/customers", "/admin/customers/**").hasRole("SUPER_ADMIN")
                        // /auth/me, /auth/me/password, /auth/me/email-change need any valid JWT
                        .anyRequest().authenticated()
                )
                // Anonymous user disabled so only JWT identity is accepted
                .anonymous(anonymous -> anonymous.disable())
                // Parse Authorization header before Spring Security login filter
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
