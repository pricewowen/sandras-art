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
//   4 Spring Security @PreAuthorize and role checks read from SecurityContext
public class JwtAuthFilter extends OncePerRequestFilter {

    // Shared validator that checks signature expiry and enabled claim
    private final JwtValidator jwtValidator;

    // Spring or SecurityConfig constructs this with a JwtValidator bean
    public JwtAuthFilter(JwtValidator jwtValidator) {
        this.jwtValidator = jwtValidator;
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
            // Reject invalid, expired, or disabled-account tokens silently
            if (jwtValidator.isValid(token) && jwtValidator.isEnabled(token)) {
                // subject becomes the principal name in SecurityContext
                String subject = jwtValidator.extractSubject(token);
                // role from the token becomes a Spring granted authority
                String role = jwtValidator.extractRole(token);

                // Spring expects authorities prefixed with ROLE_
                // Example token role ADMIN becomes authority ROLE_ADMIN
                List<SimpleGrantedAuthority> authorities = role != null
                        ? List.of(new SimpleGrantedAuthority("ROLE_" + role))
                        : List.of();

                // Build an authenticated token with email as principal and role as authority
                UsernamePasswordAuthenticationToken auth =
                        new UsernamePasswordAuthenticationToken(subject, null, authorities);
                // Attach client IP and session id for audit if needed
                auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                // Store auth on this thread so @PreAuthorize and getPrincipal work
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
            // Invalid token leaves SecurityContext empty so secured endpoints return 401
        }

        // Always continue the filter chain even when no token or invalid token
        filterChain.doFilter(request, response);
    }
}
