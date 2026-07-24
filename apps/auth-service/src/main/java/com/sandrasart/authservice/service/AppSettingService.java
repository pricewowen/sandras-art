package com.sandrasart.authservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sandrasart.authservice.dto.AISettingsResponse;
import com.sandrasart.authservice.dto.InstagramSettingsResponse;
import com.sandrasart.authservice.secrets.SecretStore;
import com.sandrasart.authservice.secrets.StoredSecret;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;

// Admin-rotatable OpenRouter + Instagram secrets via Azure Key Vault (single SoT).
@Service
public class AppSettingService {

    private static final Logger log = LoggerFactory.getLogger(AppSettingService.class);

    static final String OPENROUTER_SECRET_NAME = "openrouter-api-key";
    static final String INSTAGRAM_SECRET_NAME = "instagram-access-token";
    private static final long REFRESH_RECOMMENDED_DAYS = 7L;

    private final SecretStore secretStore;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newHttpClient();

    public AppSettingService(SecretStore secretStore, ObjectMapper objectMapper) {
        this.secretStore = secretStore;
        this.objectMapper = objectMapper;
    }

    public String getActiveKey() {
        return secretStore.getSecret(OPENROUTER_SECRET_NAME)
                .map(StoredSecret::value)
                .filter(v -> v != null && !v.isBlank())
                .orElse(null);
    }

    public AISettingsResponse getMaskedSettings() {
        return secretStore.getSecret(OPENROUTER_SECRET_NAME)
                .filter(s -> s.value() != null && !s.value().isBlank())
                .map(s -> new AISettingsResponse(true, maskSecret(s.value()), "vault"))
                .orElseGet(() -> new AISettingsResponse(false, null, "none"));
    }

    public AISettingsResponse rotateKey(String newKey) {
        secretStore.setSecret(OPENROUTER_SECRET_NAME, newKey.trim());
        return getMaskedSettings();
    }

    public String getActiveInstagramToken() {
        return secretStore.getSecret(INSTAGRAM_SECRET_NAME)
                .map(StoredSecret::value)
                .filter(v -> v != null && !v.isBlank())
                .orElse(null);
    }

    public InstagramSettingsResponse getMaskedInstagramSettings() {
        return secretStore.getSecret(INSTAGRAM_SECRET_NAME)
                .filter(s -> s.value() != null && !s.value().isBlank())
                .map(s -> {
                    String expiresAt = s.expiresOn() != null ? s.expiresOn().toInstant().toString() : null;
                    return buildInstagramResponse(true, maskSecret(s.value()), "vault", expiresAt);
                })
                .orElseGet(() -> buildInstagramResponse(false, null, "none", null));
    }

    public InstagramSettingsResponse rotateInstagramToken(String newToken) {
        // Fresh paste — clear expiry until Extend sets Meta expires_in.
        secretStore.setSecret(INSTAGRAM_SECRET_NAME, newToken.trim(), null);
        return getMaskedInstagramSettings();
    }

    public InstagramSettingsResponse extendInstagramToken() {
        String current = getActiveInstagramToken();
        if (current == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "No Instagram token configured to extend.");
        }

        try {
            String url = "https://graph.instagram.com/refresh_access_token"
                    + "?grant_type=ig_refresh_token"
                    + "&access_token=" + URLEncoder.encode(current, StandardCharsets.UTF_8);
            HttpRequest request = HttpRequest.newBuilder(URI.create(url)).GET().build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.warn("[INSTAGRAM] refresh_access_token failed status={}", response.statusCode());
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Instagram could not extend this token. Generate a new long-lived token in Meta and paste it here.");
            }

            JsonNode node = objectMapper.readTree(response.body());
            if (node.has("error")) {
                String message = node.path("error").path("message").asText("Token refresh failed");
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, message);
            }

            String accessToken = node.path("access_token").asText(null);
            if (accessToken == null || accessToken.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY, "Instagram refresh returned no access_token.");
            }

            long expiresIn = node.path("expires_in").asLong(0L);
            OffsetDateTime expiresOn = expiresIn > 0
                    ? OffsetDateTime.ofInstant(Instant.now().plusSeconds(expiresIn), ZoneOffset.UTC)
                    : null;

            secretStore.setSecret(INSTAGRAM_SECRET_NAME, accessToken.trim(), expiresOn);
            return getMaskedInstagramSettings();
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception e) {
            log.warn("[INSTAGRAM] refresh_access_token error: {}", e.getMessage());
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Instagram token refresh failed. Try again or paste a new token.");
        }
    }

    private InstagramSettingsResponse buildInstagramResponse(
            boolean configured, String masked, String source, String expiresAt) {
        return new InstagramSettingsResponse(
                configured,
                masked,
                source,
                expiresAt,
                isRefreshRecommended(configured, expiresAt));
    }

    private static boolean isRefreshRecommended(boolean configured, String expiresAt) {
        if (!configured) return false;
        if (expiresAt == null || expiresAt.isBlank()) return true;
        try {
            Instant expiry = Instant.parse(expiresAt.trim());
            Instant threshold = Instant.now().plus(REFRESH_RECOMMENDED_DAYS, ChronoUnit.DAYS);
            return !expiry.isAfter(threshold);
        } catch (Exception e) {
            return true;
        }
    }

    private static String maskSecret(String value) {
        String last4 = value.length() > 4 ? value.substring(value.length() - 4) : value;
        return "••••" + last4;
    }
}
