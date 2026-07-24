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

// Fetches OpenRouter key + desk AI enabled flag from auth-service (Key Vault + app_settings).
// Cached briefly so AI bursts do not hammer auth-service.
public class AISettingsClient {

    private static final Logger log = LoggerFactory.getLogger(AISettingsClient.class);
    private static final long CACHE_TTL_MS = 30_000L;

    private final String authServiceBaseUrl;
    private final String internalSharedSecret;
    private final RestTemplate restTemplate;

    private final AtomicReference<Snapshot> cached = new AtomicReference<>();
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
    public boolean isEnabled() {
        Snapshot snap = load();
        return snap != null && snap.enabled;
    }

    // Returns null when no key is configured or auth-service is unreachable.
    public String getApiKey() {
        Snapshot snap = load();
        if (snap == null) return null;
        String key = snap.apiKey;
        return key == null || key.isBlank() ? null : key;
    }

    @SuppressWarnings("unchecked")
    private Snapshot load() {
        long now = System.currentTimeMillis();
        Snapshot existing = cached.get();
        if (existing != null && now - cachedAt.get() < CACHE_TTL_MS) {
            return existing;
        }
        try {
            String url = authServiceBaseUrl + "/api/v1/auth/internal/ai-settings";
            HttpHeaders headers = new HttpHeaders();
            headers.set("X-Internal-Secret", internalSharedSecret);
            ResponseEntity<Map> response = restTemplate.exchange(
                    url, HttpMethod.GET, new HttpEntity<>(headers), Map.class);
            Map<String, Object> body = response.getBody();
            if (body == null) return existing;
            Map<String, Object> data = (Map<String, Object>) body.get("data");
            if (data == null) return existing;
            String key = data.get("apiKey") == null ? "" : String.valueOf(data.get("apiKey"));
            boolean enabled = parseEnabled(data.get("enabled"));
            Snapshot next = new Snapshot(key, enabled);
            cached.set(next);
            cachedAt.set(now);
            return next;
        } catch (Exception e) {
            log.warn("[AI SETTINGS] Failed to fetch AI settings from auth-service: {}", e.getMessage());
            return existing;
        }
    }

    private static boolean parseEnabled(Object value) {
        if (value instanceof Boolean b) return b;
        if (value == null) return true;
        return Boolean.parseBoolean(String.valueOf(value).trim());
    }

    private static String trimTrailingSlash(String url) {
        if (url == null || url.isBlank()) return "http://localhost:8083";
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }

    private record Snapshot(String apiKey, boolean enabled) {}
}
