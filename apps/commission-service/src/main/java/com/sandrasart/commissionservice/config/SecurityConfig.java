package com.sandrasart.commissionservice.config;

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

// JWT rules for public create and token upload vs admin review routes
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public JwtValidator jwtValidator(@Value("${app.jwt.secret}") String secret) {
        return new JwtValidator(secret);
    }

    @Bean
    public AccountStatusChecker accountStatusChecker(
            @Value("${app.auth.account-status-url:}") String statusUrl,
            @Value("${app.internal.shared-secret:}") String internalSecret,
            @Value("${app.auth.allow-permissive-account-status:false}") boolean allowPermissive) {
        if (statusUrl == null || statusUrl.isBlank()
                || internalSecret == null || internalSecret.isBlank()) {
            return allowPermissive
                    ? new PermissiveAccountStatusChecker()
                    : new DenyAllAccountStatusChecker();
        }
        return new CachingAccountStatusChecker(
                new HttpAccountStatusChecker(statusUrl.trim(), internalSecret),
                30_000L);
    }

    @Bean
    public JwtAuthFilter jwtAuthFilter(
            JwtValidator jwtValidator,
            AccountStatusChecker accountStatusChecker) {
        return new JwtAuthFilter(jwtValidator, accountStatusChecker);
    }

    @Bean
    public SecurityFilterChain filterChain(
            HttpSecurity http,
            JwtAuthFilter jwtAuthFilter,
            @Value("${app.swagger.enabled:false}") boolean swaggerEnabled) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"success\":false,\"data\":null,\"message\":\"Unauthorized\"}");
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"success\":false,\"data\":null,\"message\":\"Forbidden. ADMIN role required\"}");
                        })
                )
                .authorizeHttpRequests(auth -> {
                    auth.requestMatchers(HttpMethod.POST, "/commissions").permitAll();
                    auth.requestMatchers(HttpMethod.GET, "/commissions/guest/{token}").permitAll();
                    auth.requestMatchers(HttpMethod.POST, "/commissions/guest/{token}/checkout").permitAll();
                    auth.requestMatchers(HttpMethod.GET, "/commissions/my")
                            .hasAnyRole("CUSTOMER", "ADMIN", "SUPER_ADMIN");
                    auth.requestMatchers(HttpMethod.GET, "/commissions/my/{id}")
                            .hasAnyRole("CUSTOMER", "ADMIN", "SUPER_ADMIN");
                    auth.requestMatchers(HttpMethod.POST, "/commissions/{id}/checkout")
                            .hasAnyRole("CUSTOMER", "ADMIN", "SUPER_ADMIN");
                    auth.requestMatchers(HttpMethod.POST, "/commissions/{id}/images").permitAll();
                    auth.requestMatchers(HttpMethod.POST, "/commissions/payments/webhook").permitAll();
                    auth.requestMatchers("/health").permitAll();
                    if (swaggerEnabled) {
                        auth.requestMatchers(
                                "/swagger-ui.html",
                                "/swagger-ui/**",
                                "/api-docs/**"
                        ).permitAll();
                    }
                    auth.requestMatchers(HttpMethod.GET, "/commissions").hasAnyRole("ADMIN", "SUPER_ADMIN");
                    auth.requestMatchers(HttpMethod.GET, "/commissions/{id}").hasAnyRole("ADMIN", "SUPER_ADMIN");
                    auth.requestMatchers(HttpMethod.POST, "/commissions/{id}/reply")
                            .hasAnyRole("ADMIN", "SUPER_ADMIN");
                    auth.requestMatchers(HttpMethod.POST, "/commissions/{id}/offer")
                            .hasAnyRole("ADMIN", "SUPER_ADMIN");
                    auth.requestMatchers(HttpMethod.PATCH, "/commissions/{id}/status")
                            .hasAnyRole("ADMIN", "SUPER_ADMIN");
                    auth.anyRequest().authenticated();
                })
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
