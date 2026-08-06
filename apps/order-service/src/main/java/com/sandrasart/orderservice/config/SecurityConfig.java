package com.sandrasart.orderservice.config;

import com.sandrasart.security.AccountStatusChecker;
import com.sandrasart.security.CachingAccountStatusChecker;
import com.sandrasart.security.DenyAllAccountStatusChecker;
import com.sandrasart.security.HttpAccountStatusChecker;
import com.sandrasart.security.JwtAuthFilter;
import com.sandrasart.security.JwtValidator;
import com.sandrasart.security.PermissiveAccountStatusChecker;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

// Spring Security wiring for order-service HTTP access rules.
// JWT is validated here by JwtAuthFilter. Gateway on :8082 only routes.
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    // Shared JWT secret with auth-service so signature checks match minted tokens.
    @Bean
    public JwtValidator jwtValidator(@Value("${app.jwt.secret}") String secret) {
        return new JwtValidator(secret);
    }

    // Live account status via auth-service, or fail-closed / permissive fallback.
    @Bean
    public AccountStatusChecker accountStatusChecker(
            @Value("${app.auth.account-status-url:}") String statusUrl,
            @Value("${app.internal.shared-secret:}") String internalSecret,
            @Value("${app.auth.allow-permissive-account-status:false}") boolean allowPermissive) {
        if (statusUrl == null || statusUrl.isBlank()
                || internalSecret == null || internalSecret.isBlank()) {
            // Missing URL or secret. Permissive only when explicitly allowed for local use.
            return allowPermissive
                    ? new PermissiveAccountStatusChecker()
                    : new DenyAllAccountStatusChecker();
        }
        // Cache positive and negative status for 30 seconds to limit auth-service load.
        return new CachingAccountStatusChecker(
                new HttpAccountStatusChecker(statusUrl.trim(), internalSecret),
                30_000L);
    }

    // Filter that validates Bearer JWT and attaches roles before controllers run.
    @Bean
    public JwtAuthFilter jwtAuthFilter(
            JwtValidator jwtValidator,
            AccountStatusChecker accountStatusChecker) {
        return new JwtAuthFilter(jwtValidator, accountStatusChecker);
    }

    // Route rules. Internal webhook and guest token are JWT-free. Admin routes need ADMIN.
    @Bean
    public SecurityFilterChain filterChain(
            HttpSecurity http,
            JwtAuthFilter jwtAuthFilter,
            @Value("${app.swagger.enabled:false}") boolean swaggerEnabled) throws Exception {
        http
            // Stateless API. CSRF tokens are not used with JWT Bearer auth.
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(ex -> ex
                // Missing or invalid JWT becomes a JSON 401 for the frontend.
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"success\":false,\"data\":null,\"message\":\"Unauthorized\"}");
                })
                // Authenticated but wrong role becomes a JSON 403.
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"success\":false,\"data\":null,\"message\":\"Forbidden. ADMIN role required\"}");
                })
            )
            .authorizeHttpRequests(auth -> {
                // Artwork-service Stripe webhook create. JWT skipped. Secret checked in OrderController.
                auth.requestMatchers(HttpMethod.POST, "/orders/internal").permitAll();
                // Auth-service email-change fan-out. JWT skipped. Secret checked in OrderController.
                auth.requestMatchers(HttpMethod.POST, "/orders/internal/reassign-email").permitAll();
                // Guest status page from confirmation email link. Token checked in OrderService.
                auth.requestMatchers(HttpMethod.GET, "/orders/guest/{token}").permitAll();
                // Account "my orders" list and detail. CUSTOMER plus staff who shop with their own JWT.
                auth.requestMatchers(HttpMethod.GET, "/orders/my")
                        .hasAnyRole("CUSTOMER", "ADMIN", "SUPER_ADMIN");
                auth.requestMatchers(HttpMethod.GET, "/orders/my/{id}")
                        .hasAnyRole("CUSTOMER", "ADMIN", "SUPER_ADMIN");
                auth.requestMatchers("/health").permitAll();
                if (swaggerEnabled) {
                    // Local OpenAPI UI only when APP_SWAGGER_ENABLED is true.
                    auth.requestMatchers(
                            "/swagger-ui.html",
                            "/swagger-ui/**",
                            "/api-docs/**"
                    ).permitAll();
                }
                // Admin inbox, detail, status claim, and unassign. Not open to CUSTOMER alone.
                auth.requestMatchers(HttpMethod.GET, "/orders").hasAnyRole("ADMIN", "SUPER_ADMIN");
                auth.requestMatchers(HttpMethod.GET, "/orders/{id}").hasAnyRole("ADMIN", "SUPER_ADMIN");
                auth.requestMatchers(HttpMethod.PATCH, "/orders/{id}/status")
                        .hasAnyRole("ADMIN", "SUPER_ADMIN");
                auth.requestMatchers(HttpMethod.POST, "/orders/{id}/unassign")
                        .hasAnyRole("ADMIN", "SUPER_ADMIN");
                auth.anyRequest().authenticated();
            })
            // Run JWT filter before Spring's username and password filter slot.
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
