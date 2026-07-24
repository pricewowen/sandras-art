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

// Fetches the OpenRouter key from auth-service internal settings (Key Vault via auth).
// Cached briefly so AI bursts do not hammer auth-service.
public class AISettingsClient {

    private static final Logger log = LoggerFactory.getLogger(AISettingsClient.class);
    private static final long CACHE_TTL_MS = 30_000L;

    private final String authServiceBaseUrl;
    private final String internalSharedSecret;
    private final RestTemplate restTemplate;

    private final AtomicReference<String> cachedKey = new AtomicReference<>();
    private final AtomicLong cachedAt = new AtomicLong(0L);

    public AISettingsClient(
            String authServiceBaseUrl,
            String internalSharedSecret,
            RestTemplate restTemplate) {
        this.authServiceBaseUrl = trimTrailingSlash(authServiceBaseUrl);
        this.internalSharedSecret = internalSharedSecret == null ? "" : internalSharedSecret;
        this.restTemplate = restTemplate;
    }

    // Returns null when no key is configured or auth-service is unreachable.
    @SuppressWarnings("unchecked")
    public String getApiKey() {
        long now = System.currentTimeMillis();
        if (now - cachedAt.get() < CACHE_TTL_MS && cachedKey.get() != null) {
            return cachedKey.get();
        }
        try {
            String url = authServiceBaseUrl + "/api/v1/auth/internal/ai-settings";
            HttpHeaders headers = new HttpHeaders();
            headers.set("X-Internal-Secret", internalSharedSecret);
            ResponseEntity<Map> response = restTemplate.exchange(
                    url, HttpMethod.GET, new HttpEntity<>(headers), Map.class);
            Map<String, Object> body = response.getBody();
            if (body == null) return null;
            Map<String, Object> data = (Map<String, Object>) body.get("data");
            if (data == null) return null;
            String key = (String) data.get("apiKey");
            if (key == null || key.isBlank()) return null;
            cachedKey.set(key);
            cachedAt.set(now);
            return key;
        } catch (Exception e) {
            log.warn("[AI SETTINGS] Failed to fetch OpenRouter key from auth-service: {}", e.getMessage());
            return null;
        }
    }

    private static String trimTrailingSlash(String url) {
        if (url == null || url.isBlank()) return "http://localhost:8083";
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
