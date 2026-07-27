package com.sandrasart.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;

// Validates JWT tokens that auth-service created.
// Used by JwtAuthFilter on artwork, commission, order, and auth services.
// Data hop step 3: each service checks signature and expiry before handling the request.
public class JwtValidator {

    // Same shared secret as JwtTokenService so verify matches sign.
    private final SecretKey key;

    // Builds the validator from JWT_SECRET configured in each service.
    public JwtValidator(String secret) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    // Returns true when the token is signed correctly and not expired.
    // Returns false for bad signature, tampering, or expiry.
    public boolean isValid(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (Exception e) {
            // Any parse or verify failure means treat the token as invalid.
            return false;
        }
    }

    // Reads the subject claim which holds the user email.
    public String extractSubject(String token) {
        return parseClaims(token).getSubject();
    }

    // Reads the role claim such as ADMIN or CUSTOMER.
    // Returns null when the token has no role which is ok for some endpoints.
    public String extractRole(String token) {
        return parseClaims(token).get("role", String.class);
    }

    /**
     * Returns whether the account was enabled when the token was issued.
     * Missing claim is treated as enabled for tokens minted before this claim existed.
     */
    // Lets auth disable a user without invalidating the signature immediately.
    // Issued claim is a hint only. AccountStatusChecker is the live source of truth.
    public boolean isEnabled(String token) {
        Boolean enabled = parseClaims(token).get("enabled", Boolean.class);
        // Old tokens without the claim still count as enabled.
        return enabled == null || Boolean.TRUE.equals(enabled);
    }

    // Parses the JWT, verifies the HMAC signature, and returns the claim payload.
    private Claims parseClaims(String token) {
        return Jwts.parser()
                // Must use the same key auth-service used to sign.
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
