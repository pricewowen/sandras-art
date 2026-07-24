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

// Security config for auth-service, JWT validation, BCrypt, and route matchers
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public JwtTokenService jwtTokenService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-ms}") long expirationMs) {
        return new JwtTokenService(secret, expirationMs);
    }

    @Bean
    public JwtValidator jwtValidator(@Value("${app.jwt.secret}") String secret) {
        return new JwtValidator(secret);
    }

    @Bean
    public AccountStatusChecker accountStatusChecker(
            AdminRepository adminRepository,
            CustomerRepository customerRepository) {
        return new CachingAccountStatusChecker(
                new DatabaseAccountStatusChecker(adminRepository, customerRepository),
                30_000L);
    }

    @Bean
    public JwtAuthFilter jwtAuthFilter(
            JwtValidator jwtValidator,
            AccountStatusChecker accountStatusChecker) {
        return new JwtAuthFilter(jwtValidator, accountStatusChecker);
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(
            HttpSecurity http,
            JwtAuthFilter jwtAuthFilter,
            @Value("${app.swagger.enabled:true}") boolean swaggerEnabled) throws Exception {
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
                .authorizeHttpRequests(auth -> {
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
                            "/auth/internal/ai-settings"
                    ).permitAll();
                    if (swaggerEnabled) {
                        auth.requestMatchers(
                                "/swagger-ui.html",
                                "/swagger-ui/**",
                                "/api-docs/**"
                        ).permitAll();
                    }
                    auth.requestMatchers("/admin/users", "/admin/users/**").hasRole("SUPER_ADMIN");
                    auth.requestMatchers("/admin/customers", "/admin/customers/**").hasRole("SUPER_ADMIN");
                    auth.requestMatchers("/admin/settings/ai", "/admin/settings/ai/**").hasAnyRole("ADMIN", "SUPER_ADMIN");
                    auth.anyRequest().authenticated();
                })
                .anonymous(anonymous -> anonymous.disable())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
