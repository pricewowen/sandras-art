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

// Servlet filter registered on each protected microservice
// Runs once per HTTP request before controller code
// Data hop overview:
//   1 auth-service login returns a JWT to the client
//   2 client sends Authorization Bearer token on each API call
//   3 this filter validates the token and fills SecurityContext
//   4 optional AccountStatusChecker re-checks enabled in auth_db
//   5 Spring Security @PreAuthorize and role checks read from SecurityContext
public class JwtAuthFilter extends OncePerRequestFilter {

    // Shared validator that checks signature expiry and issued enabled claim
    private final JwtValidator jwtValidator;
    // Live enabled check against auth-service (or local DB on auth-service)
    private final AccountStatusChecker accountStatusChecker;

    public JwtAuthFilter(JwtValidator jwtValidator) {
        this(jwtValidator, new PermissiveAccountStatusChecker());
    }

    public JwtAuthFilter(JwtValidator jwtValidator, AccountStatusChecker accountStatusChecker) {
        this.jwtValidator = jwtValidator;
        this.accountStatusChecker = accountStatusChecker != null
                ? accountStatusChecker
                : new PermissiveAccountStatusChecker();
    }

    // Reads Bearer header, validates JWT, and sets the authenticated user on the request
    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        // Standard header the frontend sets after login
        String header = request.getHeader("Authorization");

        // Only process requests that include a Bearer token
        if (header != null && header.startsWith("Bearer ")) {
            // Strip the Bearer prefix to get the raw JWT string
            String token = header.substring(7);
            // Reject invalid or expired tokens. Issued enabled claim is not source of truth.
            if (jwtValidator.isValid(token) && jwtValidator.isEnabled(token)) {
                String subject = jwtValidator.extractSubject(token);
                // Live check so disabled accounts lose access before JWT expiry
                if (subject != null
                        && !subject.isBlank()
                        && accountStatusChecker.isAccountEnabled(subject)) {
                    String role = jwtValidator.extractRole(token);

                    List<SimpleGrantedAuthority> authorities = role != null
                            ? List.of(new SimpleGrantedAuthority("ROLE_" + role))
                            : List.of();

                    UsernamePasswordAuthenticationToken auth =
                            new UsernamePasswordAuthenticationToken(subject, null, authorities);
                    auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            }
            // Invalid, expired, or disabled account leaves SecurityContext empty → 401
        }

        filterChain.doFilter(request, response);
    }
}
