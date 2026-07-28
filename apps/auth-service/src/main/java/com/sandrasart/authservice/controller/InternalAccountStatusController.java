package com.sandrasart.authservice.controller;

import com.sandrasart.common.ApiResponse;
import com.sandrasart.security.AccountStatusChecker;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;

// Service-to-service account enabled lookup for JwtAuthFilter on other microservices.
// Other services call this instead of reading auth_db directly.
// PermitAll in SecurityConfig, then guarded by X-Internal-Secret header.
// Response shape is { enabled: true|false }. Soft-disabled and unknown emails become false.
@RestController
@RequestMapping("/auth/internal")
public class InternalAccountStatusController {

    // Same AccountStatusChecker bean used by local JwtAuthFilter (cached DB lookup).
    private final AccountStatusChecker accountStatusChecker;
    // Shared secret from app.internal.shared-secret. Empty means all callers fail closed.
    private final String internalSharedSecret;

    // Wires status checker and internal secret from config.
    public InternalAccountStatusController(
            AccountStatusChecker accountStatusChecker,
            @Value("${app.internal.shared-secret:}") String internalSharedSecret) {
        this.accountStatusChecker = accountStatusChecker;
        // Null config becomes empty string so secretsMatch always rejects.
        this.internalSharedSecret = internalSharedSecret == null ? "" : internalSharedSecret;
    }

    // GET enabled flag for an email. Used after remote JWT signature check.
    // Header X-Internal-Secret must match. Query param email is the JWT subject.
    @GetMapping("/account-status")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> accountStatus(
            @RequestHeader(value = "X-Internal-Secret", required = false) String secret,
            @RequestParam("email") String email) {
        // Constant-time compare. Wrong or missing secret becomes 401.
        if (!secretsMatch(secret, internalSharedSecret)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }
        // Goes to the local AccountStatusChecker bean (DB lookup on auth_db, often cached).
        boolean enabled = accountStatusChecker.isAccountEnabled(email);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("enabled", enabled)));
    }

    // Timing-safe equality so callers cannot probe secret length from response time.
    // Blank expected secret fails closed (no open internal endpoint in misconfig).
    private static boolean secretsMatch(String provided, String expected) {
        if (expected == null || expected.isBlank() || provided == null) {
            return false;
        }
        byte[] a = provided.getBytes(StandardCharsets.UTF_8);
        byte[] b = expected.getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(a, b);
    }
}
