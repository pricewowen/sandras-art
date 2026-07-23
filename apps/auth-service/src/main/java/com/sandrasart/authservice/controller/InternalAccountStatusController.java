package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.ApiResponse;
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

/**
 * Service-to-service account enabled lookup for JwtAuthFilter on other services.
 */
@RestController
@RequestMapping("/auth/internal")
public class InternalAccountStatusController {

    private final AccountStatusChecker accountStatusChecker;
    private final String internalSharedSecret;

    public InternalAccountStatusController(
            AccountStatusChecker accountStatusChecker,
            @Value("${app.internal.shared-secret:}") String internalSharedSecret) {
        this.accountStatusChecker = accountStatusChecker;
        this.internalSharedSecret = internalSharedSecret == null ? "" : internalSharedSecret;
    }

    @GetMapping("/account-status")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> accountStatus(
            @RequestHeader(value = "X-Internal-Secret", required = false) String secret,
            @RequestParam("email") String email) {
        if (!secretsMatch(secret, internalSharedSecret)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }
        boolean enabled = accountStatusChecker.isAccountEnabled(email);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("enabled", enabled)));
    }

    private static boolean secretsMatch(String provided, String expected) {
        if (expected == null || expected.isBlank() || provided == null) {
            return false;
        }
        byte[] a = provided.getBytes(StandardCharsets.UTF_8);
        byte[] b = expected.getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(a, b);
    }
}
