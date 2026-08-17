package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.service.AppSettingService;
import com.sandrasart.common.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.LinkedHashMap;
import java.util.Map;

// Internal service-to-service OpenRouter key fetch for artwork and commission AI clients.
// PermitAll in SecurityConfig, then guarded by X-Internal-Secret.
// Gateway DenyInternalPathsFilter blocks /internal/ from outside callers.
@RestController
@RequestMapping("/auth/internal/ai-settings")
public class InternalAISettingsController {

    // Reads Key Vault OpenRouter key. Desk AI is always on when a key is present.
    private final AppSettingService appSettingService;
    // Shared secret from app.internal.shared-secret. Empty means all callers fail closed.
    private final String internalSharedSecret;

    // Wires AI settings and internal secret from config.
    public InternalAISettingsController(
            AppSettingService appSettingService,
            @Value("${app.internal.shared-secret:}") String internalSharedSecret) {
        this.appSettingService = appSettingService;
        // Null config becomes empty string so secretsMatch always rejects.
        this.internalSharedSecret = internalSharedSecret == null ? "" : internalSharedSecret;
    }

    // Returns the real OpenRouter key for peer AI clients. Desk AI is always on when a key is present.
    // Wrong or missing X-Internal-Secret becomes 401.
    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getKey(
            @RequestHeader(value = "X-Internal-Secret", required = false) String secret) {
        if (!secretsMatch(secret, internalSharedSecret)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }
        // Real key for server-side AI calls. Empty string when Key Vault has no value.
        String key = appSettingService.getActiveKey();
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("apiKey", key == null ? "" : key);
        // Desk AI is always on when a key is present.
        data.put("enabled", true);
        return ResponseEntity.ok(ApiResponse.ok(data));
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
