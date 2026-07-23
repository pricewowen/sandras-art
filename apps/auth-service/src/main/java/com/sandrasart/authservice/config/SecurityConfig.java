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

// Security configuration for auth-service — JWT validation and role-based access control
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    // Configures the JWT token service for signing tokens
    @Bean
    public JwtTokenService jwtTokenService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-ms}") long expirationMs) {
        return new JwtTokenService(secret, expirationMs);
    }

    // Configures the JWT validator for verifying incoming tokens
    @Bean
    public JwtValidator jwtValidator(@Value("${app.jwt.secret}") String secret) {
        return new JwtValidator(secret);
    }

    // Configures the JWT auth filter using the validator
    @Bean
    public JwtAuthFilter jwtAuthFilter(JwtValidator jwtValidator) {
        return new JwtAuthFilter(jwtValidator);
    }

    // Configures BCrypt password encoder
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Configures security filter chain — public routes and role-based protected routes
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtAuthFilter jwtAuthFilter) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"success\":false,\"data\":null,\"message\":\"You do not have permission to do that. Sign in and try again.\"}");
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"success\":false,\"data\":null,\"message\":\"Forbidden. Insufficient role\"}");
                        })
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/health", "/auth/login", "/auth/register", "/auth/forgot-password", "/auth/reset-password",
                                "/auth/confirm-email-change", "/auth/verify-email", "/auth/resend-verification",
                                "/swagger-ui.html", "/swagger-ui/**", "/api-docs/**").permitAll()
                        .requestMatchers("/admin/users", "/admin/users/**").hasRole("SUPER_ADMIN")
                        .requestMatchers("/admin/customers", "/admin/customers/**").hasRole("SUPER_ADMIN")
                        .anyRequest().authenticated()
                )
                .anonymous(anonymous -> anonymous.disable())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
