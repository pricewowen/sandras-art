package com.sandrasart.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;

// Validates JWT tokens issued by auth-service and extracts claims
public class JwtValidator {

    private final SecretKey key;

    // Initializes the validator with the shared secret
    public JwtValidator(String secret) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    // Returns true if the token signature and expiry are valid
    public boolean isValid(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    // Extracts the subject (email) from a valid token
    public String extractSubject(String token) {
        return parseClaims(token).getSubject();
    }

    // Extracts the role claim from a valid token; returns null if absent
    public String extractRole(String token) {
        return parseClaims(token).get("role", String.class);
    }

    /**
     * Returns whether the account was enabled when the token was issued.
     * Missing claim is treated as enabled for tokens minted before this claim existed.
     */
    public boolean isEnabled(String token) {
        Boolean enabled = parseClaims(token).get("enabled", Boolean.class);
        return enabled == null || Boolean.TRUE.equals(enabled);
    }

    // Parses and returns the claims payload from the signed JWT
    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
