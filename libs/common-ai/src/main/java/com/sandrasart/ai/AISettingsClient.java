package com.sandrasart.ai;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;

import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;

// Fetches OpenRouter key and desk AI enabled flag from auth-service.
// Auth-service reads Key Vault plus app_settings, then returns them on an internal endpoint.
// Artwork and commission services call this peer path directly, not through gateway :8082.
// Cached briefly so AI bursts do not hammer auth-service on every prompt.
public class AISettingsClient {

    private static final Logger log = LoggerFactory.getLogger(AISettingsClient.class);
    // Fresh settings at most every 30 seconds. Stale cache is better than failing open mid-burst.
    private static final long CACHE_TTL_MS = 30_000L;

    // Base URL for auth-service, usually http://localhost:8083 in local runs.
    private final String authServiceBaseUrl;
    // Same X-Internal-Secret peer services use for account-status and other internal hops.
    private final String internalSharedSecret;
    // Shared RestTemplate from CommonAiAutoConfiguration (openRouterRestTemplate bean).
    private final RestTemplate restTemplate;

    // Last successful snapshot of apiKey plus enabled.
    private final AtomicReference<Snapshot> cached = new AtomicReference<>();
    // Wall-clock time when cached was last refreshed.
    private final AtomicLong cachedAt = new AtomicLong(0L);

    public AISettingsClient(
            String authServiceBaseUrl,
            String internalSharedSecret,
            RestTemplate restTemplate) {
        this.authServiceBaseUrl = trimTrailingSlash(authServiceBaseUrl);
        this.internalSharedSecret = internalSharedSecret == null ? "" : internalSharedSecret;
        this.restTemplate = restTemplate;
    }

    // Desk AI help toggle from Studio settings (env default when unset in DB).
    // OpenRouterClient callers should check this before spending a completion.
    public boolean isEnabled() {
        Snapshot snap = load();
        return snap != null && snap.enabled;
    }

    // Returns the OpenRouter API key string, or null when missing or unreachable.
    // OpenRouterClient then puts this key on the Authorization Bearer header to OpenRouter.
    public String getApiKey() {
        Snapshot snap = load();
        if (snap == null) return null;
        String key = snap.apiKey;
        return key == null || key.isBlank() ? null : key;
    }

    @SuppressWarnings("unchecked")
    // Cache hit returns quickly. Miss goes to auth-service internal AI settings.
    private Snapshot load() {
        long now = System.currentTimeMillis();
        Snapshot existing = cached.get();
        // Still within TTL. Reuse without another HTTP hop.
        if (existing != null && now - cachedAt.get() < CACHE_TTL_MS) {
            return existing;
        }
        try {
            // Peer-only path. DenyInternalPathsFilter returns 404 if a browser hits this via gateway.
            String url = authServiceBaseUrl + "/api/v1/auth/internal/ai-settings";
            HttpHeaders headers = new HttpHeaders();
            // Auth-service rejects the call when this secret does not match.
            headers.set("X-Internal-Secret", internalSharedSecret);
            ResponseEntity<Map> response = restTemplate.exchange(
                    url, HttpMethod.GET, new HttpEntity<>(headers), Map.class);
            Map<String, Object> body = response.getBody();
            // Keep prior cache when the response body is empty.
            if (body == null) return existing;
            // ApiResponse envelope. data holds apiKey and enabled.
            Map<String, Object> data = (Map<String, Object>) body.get("data");
            if (data == null) return existing;
            String key = data.get("apiKey") == null ? "" : String.valueOf(data.get("apiKey"));
            boolean enabled = parseEnabled(data.get("enabled"));
            Snapshot next = new Snapshot(key, enabled);
            cached.set(next);
            cachedAt.set(now);
            return next;
        } catch (Exception e) {
            // Soft-fail. Prefer last known settings over blocking every AI call.
            log.warn("[AI SETTINGS] Failed to fetch AI settings from auth-service: {}", e.getMessage());
            return existing;
        }
    }

    // Missing enabled field defaults to true so older payloads still allow AI.
    private static boolean parseEnabled(Object value) {
        if (value instanceof Boolean b) return b;
        if (value == null) return true;
        return Boolean.parseBoolean(String.valueOf(value).trim());
    }

    // Normalize base URL. Blank config falls back to local auth-service on :8083.
    private static String trimTrailingSlash(String url) {
        if (url == null || url.isBlank()) return "http://localhost:8083";
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }

    // Immutable cache row. apiKey never goes into logs from this record alone.
    private record Snapshot(String apiKey, boolean enabled) {}
}
