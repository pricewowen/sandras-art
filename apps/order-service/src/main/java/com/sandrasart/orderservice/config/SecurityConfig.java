package com.sandrasart.orderservice.config;

import com.sandrasart.security.JwtAuthFilter;
import com.sandrasart.security.JwtValidator;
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

// Spring Security wiring for order-service HTTP access rules
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    // Validates Bearer JWT tokens using the shared app.jwt.secret
    @Bean
    public JwtValidator jwtValidator(@Value("${app.jwt.secret}") String secret) {
        return new JwtValidator(secret);
    }

    // Runs on every request before Spring Security authorization checks
    @Bean
    public JwtAuthFilter jwtAuthFilter(JwtValidator jwtValidator) {
        return new JwtAuthFilter(jwtValidator);
    }

    // Defines which routes need JWT roles vs no auth at all
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtAuthFilter jwtAuthFilter) throws Exception {
        http
            // REST API uses Bearer tokens, not browser form login
            .csrf(csrf -> csrf.disable())
            // No server-side sessions, each request stands alone
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            // Missing or invalid JWT returns JSON 401 for API clients
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"success\":false,\"data\":null,\"message\":\"Unauthorized\"}");
                })
            )
            .authorizeHttpRequests(auth -> auth
                // Internal create from artwork-service Stripe webhook, no JWT
                // Controller checks X-Internal-Secret instead of relying on JWT
                .requestMatchers(HttpMethod.POST, "/orders/internal").permitAll()
                // Public checkout create, customer or admin JWT required
                .requestMatchers(HttpMethod.POST, "/orders").hasAnyRole("CUSTOMER", "ADMIN", "SUPER_ADMIN")
                // Signed-in customer order history from JWT email subject
                .requestMatchers(HttpMethod.GET, "/orders/my").hasAnyRole("CUSTOMER", "ADMIN", "SUPER_ADMIN")
                // Health and OpenAPI docs stay open for probes and dev tools
                .requestMatchers("/health", "/swagger-ui.html", "/swagger-ui/**", "/api-docs/**").permitAll()
                // Admin inbox list, admin JWT only
                .requestMatchers(HttpMethod.GET, "/orders").hasAnyRole("ADMIN", "SUPER_ADMIN")
                // Admin single order detail, admin JWT only
                .requestMatchers(HttpMethod.GET, "/orders/**").hasAnyRole("ADMIN", "SUPER_ADMIN")
                // Admin fulfillment status patch, admin JWT only
                .requestMatchers(HttpMethod.PATCH, "/orders/*/status").hasAnyRole("ADMIN", "SUPER_ADMIN")
                // Any other route still needs a valid JWT
                .anyRequest().authenticated()
            )
            // Parse Authorization Bearer header and populate SecurityContext
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
