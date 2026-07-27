package com.sandrasart.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

// Servlet filter registered on each protected microservice (artwork, commission, auth, order).
// Runs once per HTTP request before controller code.
// Gateway on :8082 does not run this filter. It only routes. JWT validation happens here.
// Login on auth-service mints a JWT. The client then sends Authorization Bearer on each API call.
// This filter validates the token, then AccountStatusChecker re-checks enabled in auth_db.
// Spring Security @PreAuthorize and role checks then read from SecurityContext.
public class JwtAuthFilter extends OncePerRequestFilter {

    // Shared validator that checks signature, expiry, and issued enabled claim.
    private final JwtValidator jwtValidator;
    // Live enabled check against auth-service (or local DB on auth-service itself).
    private final AccountStatusChecker accountStatusChecker;

    // Convenience ctor. Fail-closed when no live checker is supplied.
    public JwtAuthFilter(JwtValidator jwtValidator) {
        this(jwtValidator, new DenyAllAccountStatusChecker());
    }

    // Preferred ctor. Wires validator plus the live or cached status checker.
    public JwtAuthFilter(JwtValidator jwtValidator, AccountStatusChecker accountStatusChecker) {
        this.jwtValidator = jwtValidator;
        // Null checker becomes DenyAll so missing wiring cannot open access.
        this.accountStatusChecker = accountStatusChecker != null
                ? accountStatusChecker
                : new DenyAllAccountStatusChecker();
    }

    // Reads Bearer header, validates JWT, then sets the authenticated user on the request.
    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        // Standard header the frontend sets after login.
        String header = request.getHeader("Authorization");

        // Only process requests that include a Bearer token.
        if (header != null && header.startsWith("Bearer ")) {
            // Strip the Bearer prefix to get the raw JWT string.
            String token = header.substring(7);
            // Reject invalid or expired tokens. Issued enabled claim is not source of truth.
            if (jwtValidator.isValid(token) && jwtValidator.isEnabled(token)) {
                // Subject is usually the user email from login.
                String subject = jwtValidator.extractSubject(token);
                // Live check so disabled accounts lose access before JWT expiry.
                // HttpAccountStatusChecker or CachingAccountStatusChecker usually backs this call.
                if (subject != null
                        && !subject.isBlank()
                        && accountStatusChecker.isAccountEnabled(subject)) {
                    // Role claim such as ADMIN or CUSTOMER from token minting.
                    String role = jwtValidator.extractRole(token);

                    // Spring expects ROLE_ prefix. Empty list when claim is missing.
                    List<SimpleGrantedAuthority> authorities = role != null
                            ? List.of(new SimpleGrantedAuthority("ROLE_" + role))
                            : List.of();

                    // Principal becomes the email. Credentials stay null for JWT auth.
                    UsernamePasswordAuthenticationToken auth =
                            new UsernamePasswordAuthenticationToken(subject, null, authorities);
                    // Attach request details for audit-style consumers of Authentication.
                    auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    // Controllers and @PreAuthorize now see this user for the request.
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            }
            // Invalid, expired, or disabled account leaves SecurityContext empty.
            // Security config then returns 401 for endpoints that require authentication.
        }

        // Always continue the chain. Security config decides anonymous vs authenticated.
        filterChain.doFilter(request, response);
    }
}
