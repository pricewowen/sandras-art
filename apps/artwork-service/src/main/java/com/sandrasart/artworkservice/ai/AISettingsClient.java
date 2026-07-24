package com.sandrasart.artworkservice.ai;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;

// Fetches the current OpenRouter key from auth-service's internal settings
// endpoint. Cached for 30s so a burst of AI calls doesn't hammer auth-service.
@Component
public class AISettingsClient {

    private static final Logger log = LoggerFactory.getLogger(AISettingsClient.class);
    private static final long CACHE_TTL_MS = 30_000L;

    private final String authServiceBaseUrl;
    private final RestTemplate restTemplate = new RestTemplate();

    private final AtomicReference<String> cachedKey = new AtomicReference<>();
    private final AtomicLong cachedAt = new AtomicLong(0L);

    public AISettingsClient(@Value("${auth.service.url:http://localhost:8083}") String authServiceBaseUrl) {
        this.authServiceBaseUrl = trimTrailingSlash(authServiceBaseUrl);
    }

    // Returns null if no key is configured anywhere, or if auth-service is unreachable.
    // Callers must handle null by returning an empty AI suggestion, never throwing.
    @SuppressWarnings("unchecked")
    public String getApiKey() {
        long now = System.currentTimeMillis();
        if (now - cachedAt.get() < CACHE_TTL_MS && cachedKey.get() != null) {
            return cachedKey.get();
        }
        try {
            String url = authServiceBaseUrl + "/api/v1/auth/internal/ai-settings";
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            if (response == null) return null;
            Map<String, Object> data = (Map<String, Object>) response.get("data");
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