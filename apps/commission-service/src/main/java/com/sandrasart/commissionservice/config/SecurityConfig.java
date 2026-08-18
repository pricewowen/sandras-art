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

// JWT rules for public create and token upload vs admin review routes.
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    // Shared secret must match the value auth-service used when minting tokens.
    @Bean
    public JwtValidator jwtValidator(@Value("${app.jwt.secret}") String secret) {
        return new JwtValidator(secret);
    }

    // Live enabled check against auth-service, or a local stub when URL or secret is missing.
    @Bean
    public AccountStatusChecker accountStatusChecker(
            @Value("${app.auth.account-status-url:}") String statusUrl,
            @Value("${app.internal.shared-secret:}") String internalSecret,
            @Value("${app.auth.allow-permissive-account-status:false}") boolean allowPermissive) {
        if (statusUrl == null || statusUrl.isBlank()
                || internalSecret == null || internalSecret.isBlank()) {
            // Permissive is for local only. Default is deny-all so missing wiring fails closed.
            return allowPermissive
                    ? new PermissiveAccountStatusChecker()
                    : new DenyAllAccountStatusChecker();
        }
        // Cache reduces auth-service chatter. Thirty seconds is the TTL used here.
        return new CachingAccountStatusChecker(
                new HttpAccountStatusChecker(statusUrl.trim(), internalSecret),
                30_000L);
    }

    // Servlet filter that validates Bearer JWTs before controller methods run.
    @Bean
    public JwtAuthFilter jwtAuthFilter(
            JwtValidator jwtValidator,
            AccountStatusChecker accountStatusChecker) {
        return new JwtAuthFilter(jwtValidator, accountStatusChecker);
    }

    // Route rules: open create, guest track, image upload, and Stripe webhook.
    // Lock admin inbox and offer or decline mutations to ADMIN roles.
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
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"success\":false,\"data\":null,\"message\":\"Unauthorized\"}");
                        })
                        // Authenticated but wrong role becomes a JSON 403.
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"success\":false,\"data\":null,\"message\":\"Forbidden. ADMIN role required\"}");
                        })
                )
                .authorizeHttpRequests(auth -> {
                    // Auth-service email-change fan-out. JWT skipped. Secret checked in controller.
                    auth.requestMatchers(HttpMethod.POST, "/commissions/internal/reassign-email").permitAll();
                    // Public create. Guests and customers may submit. Staff blocked in controller.
                    auth.requestMatchers(HttpMethod.POST, "/commissions").permitAll();
                    // Guest track page via email access token (no JWT).
                    auth.requestMatchers(HttpMethod.GET, "/commissions/guest/{token}").permitAll();
                    // Guest checkout hop via email access token (no JWT).
                    auth.requestMatchers(HttpMethod.POST, "/commissions/guest/{token}/checkout").permitAll();
                    // /my roles: CUSTOMER, ADMIN, SUPER_ADMIN. Filters by JWT email ownership.
                    auth.requestMatchers(HttpMethod.GET, "/commissions/my")
                            .hasAnyRole("CUSTOMER", "ADMIN", "SUPER_ADMIN");
                    auth.requestMatchers(HttpMethod.GET, "/commissions/my/{id}")
                            .hasAnyRole("CUSTOMER", "ADMIN", "SUPER_ADMIN");
                    // Checkout hop for JWT owners. Same /my roles as history and detail.
                    auth.requestMatchers(HttpMethod.POST, "/commissions/{id}/checkout")
                            .hasAnyRole("CUSTOMER", "ADMIN", "SUPER_ADMIN");
                    // Reference image upload. Auth is the X-Upload-Token header, not JWT.
                    auth.requestMatchers(HttpMethod.POST, "/commissions/{id}/images").permitAll();
                    // Stripe signs this route. JWT is not used for webhook trust.
                    auth.requestMatchers(HttpMethod.POST, "/commissions/payments/webhook").permitAll();
                    // Probes and load balancers hit this without credentials.
                    auth.requestMatchers("/health").permitAll();
                    if (swaggerEnabled) {
                        // OpenAPI UI is optional and usually off in production.
                        auth.requestMatchers(
                                "/swagger-ui.html",
                                "/swagger-ui/**",
                                "/api-docs/**"
                        ).permitAll();
                    }
                    // Admin inbox list.
                    auth.requestMatchers(HttpMethod.GET, "/commissions").hasAnyRole("ADMIN", "SUPER_ADMIN");
                    // Admin detail by public code or numeric id.
                    auth.requestMatchers(HttpMethod.GET, "/commissions/{id}").hasAnyRole("ADMIN", "SUPER_ADMIN");
                    // Offer hop. Claims unassigned requests on first send.
                    auth.requestMatchers(HttpMethod.POST, "/commissions/{id}/offer")
                            .hasAnyRole("ADMIN", "SUPER_ADMIN");
                    // Decline hop. Reject only via PATCH status.
                    auth.requestMatchers(HttpMethod.PATCH, "/commissions/{id}/status")
                            .hasAnyRole("ADMIN", "SUPER_ADMIN");
                    // Reopen hop. Closed returns to New or Awaiting Payment.
                    auth.requestMatchers(HttpMethod.POST, "/commissions/{id}/reopen")
                            .hasAnyRole("ADMIN", "SUPER_ADMIN");
                    // Release claim so another admin can take the request.
                    auth.requestMatchers(HttpMethod.POST, "/commissions/{id}/unassign")
                            .hasAnyRole("ADMIN", "SUPER_ADMIN");
                    // Admin AI assistance.
                    auth.requestMatchers("/admin/ai/**").hasAnyRole("ADMIN", "SUPER_ADMIN");
                    // Anything else still needs a valid authenticated principal.
                    auth.anyRequest().authenticated();
                })
                // Run JWT filter before Spring's username and password filter slot.
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}