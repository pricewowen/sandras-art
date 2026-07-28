package com.sandrasart.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

// Creates signed JWT tokens after login or register.
// Used only by auth-service when credentials are valid.
// Other services never call this class. They only validate with JwtValidator.
// Auth-service issues a token to the client. The client then sends it as Bearer on later calls.
public class JwtTokenService {

    // HMAC signing key derived from the shared JWT_SECRET env var.
    private final SecretKey key;
    // How long the token stays valid in milliseconds.
    private final long expirationMs;

    // Builds the service with the same secret every microservice uses to verify tokens.
    public JwtTokenService(String secret, long expirationMs) {
        // Turn the plain secret string into a key suitable for HS256 signing.
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
    }

    // Creates a token with email as subject and no role claim.
    public String generateToken(String subject) {
        return generateToken(subject, null);
    }

    // Creates a signed JWT the client stores and sends on later requests.
    // subject is usually the user email.
    // role becomes a Spring Security authority after JwtAuthFilter runs.
    public String generateToken(String subject, String role) {
        // Start building the JWT payload.
        var builder = Jwts.builder()
                // subject identifies who logged in.
                .subject(subject)
                // issuedAt records when the token was created.
                .issuedAt(new Date())
                // expiration rejects the token after this time.
                .expiration(new Date(System.currentTimeMillis() + expirationMs))
                // Issued-at hint only. Live enabled state is checked via AccountStatusChecker.
                .claim("enabled", true);

        // Only add role when the user has one such as ADMIN or CUSTOMER.
        if (role != null && !role.isBlank()) {
            builder.claim("role", role);
        }

        // Sign with the shared secret and return the compact string.
        // Compact form goes back in the login or register JSON response body.
        return builder.signWith(key).compact();
    }
}
