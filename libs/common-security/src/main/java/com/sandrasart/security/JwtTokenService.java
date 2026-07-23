package com.sandrasart.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

// Signs JWT tokens for auth-service; includes role claim for authorization
public class JwtTokenService {

    private final SecretKey key;
    private final long expirationMs;

    // Initializes the token service with the shared secret and expiration duration
    public JwtTokenService(String secret, long expirationMs) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
    }

    public String generateToken(String subject) {
        return generateToken(subject, null);
    }

    // Generates a JWT token with subject (email), optional role, and enabled claim
    public String generateToken(String subject, String role) {
        var builder = Jwts.builder()
                .subject(subject)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expirationMs))
                .claim("enabled", true);

        if (role != null && !role.isBlank()) {
            builder.claim("role", role);
        }

        return builder.signWith(key).compact();
    }
}