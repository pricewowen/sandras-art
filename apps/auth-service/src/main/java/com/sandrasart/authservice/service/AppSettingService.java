package com.sandrasart.authservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sandrasart.authservice.dto.AISettingsResponse;
import com.sandrasart.authservice.dto.InstagramSettingsResponse;
import com.sandrasart.authservice.secrets.SecretStore;
import com.sandrasart.authservice.secrets.StoredSecret;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;

// Admin-rotatable OpenRouter and Instagram secrets via Azure Key Vault (single source of truth).
// Desk AI help is always on when a key is present — no Studio enable toggle.
// Desk routes return configured + source. Internal routes return real secrets to peer services.
@Service
public class AppSettingService {

    private static final Logger log = LoggerFactory.getLogger(AppSettingService.class);

    // Key Vault secret name for the OpenRouter API key used by artwork and commission AI.
    static final String OPENROUTER_SECRET_NAME = "openrouter-api-key";
    // Key Vault secret name for the Instagram Graph long-lived access token.
    static final String INSTAGRAM_SECRET_NAME = "instagram-access-token";
    private static final Duration HTTP_CONNECT_TIMEOUT = Duration.ofSeconds(10);
    private static final Duration HTTP_REQUEST_TIMEOUT = Duration.ofSeconds(30);

    // Azure Key Vault client wrapper. Holds OpenRouter and Instagram secret values.
    private final SecretStore secretStore;
    // Root .env / process env — used only to label desk source as env vs vault.
    private final Environment environment;
    // Parses Meta refresh_access_token JSON when extending Instagram tokens.
    private final ObjectMapper objectMapper;
    // Shared HTTP client for Meta Graph refresh calls.
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(HTTP_CONNECT_TIMEOUT)
            .build();

    public AppSettingService(
            SecretStore secretStore,
            Environment environment,
            ObjectMapper objectMapper) {
        this.secretStore = secretStore;
        this.environment = environment;
        this.objectMapper = objectMapper;
    }

    // Real OpenRouter key for internal callers (artwork-service, commission-service).
    // Returns null when Key Vault has no value. Never returned on admin desk GET.
    public String getActiveKey() {
        // Optional.map drops null values, so filter only needs blank checks.
        return secretStore.getSecret(OPENROUTER_SECRET_NAME)
                .map(StoredSecret::value)
                .filter(v -> !v.isBlank())
                .orElse(null);
    }

    // Desk AI is always available when a key exists. Kept for internal AI settings payload.
    public boolean isAiAssistanceEnabled() {
        return true;
    }

    // Masked desk view for GET /admin/settings/ai. Never includes real key characters.
    public AISettingsResponse getMaskedSettings() {
        return secretStore.getSecret(OPENROUTER_SECRET_NAME)
                .filter(s -> s.value() != null && !s.value().isBlank())
                .map(s -> new AISettingsResponse(true, resolveSource(OPENROUTER_SECRET_NAME)))
                .orElseGet(() -> new AISettingsResponse(false, "none"));
    }

    // PATCH desk AI settings. Rotates Key Vault OpenRouter key (SUPER_ADMIN).
    public AISettingsResponse updateAiSettings(String apiKey) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Provide an AI key.");
        }
        secretStore.setSecret(OPENROUTER_SECRET_NAME, apiKey.trim());
        return getMaskedSettings();
    }

    // Real Instagram token for internal homepage fetch. Returns null when unset.
    public String getActiveInstagramToken() {
        // Optional.map drops null values, so filter only needs blank checks.
        return secretStore.getSecret(INSTAGRAM_SECRET_NAME)
                .map(StoredSecret::value)
                .filter(v -> !v.isBlank())
                .orElse(null);
    }

    // Masked desk view for GET /admin/settings/instagram.
    public InstagramSettingsResponse getMaskedInstagramSettings() {
        return secretStore.getSecret(INSTAGRAM_SECRET_NAME)
                .filter(s -> s.value() != null && !s.value().isBlank())
                .map(s -> new InstagramSettingsResponse(true, resolveSource(INSTAGRAM_SECRET_NAME)))
                .orElseGet(() -> new InstagramSettingsResponse(false, "none"));
    }

    // Fresh paste from Studio. Clears expiry until Extend sets Meta expires_in.
    public InstagramSettingsResponse rotateInstagramToken(String newToken) {
        secretStore.setSecret(INSTAGRAM_SECRET_NAME, newToken.trim(), null);
        return getMaskedInstagramSettings();
    }

    // Calls Meta refresh_access_token, then stores the new long-lived token and expiry in Key Vault.
    public InstagramSettingsResponse extendInstagramToken() {
        String current = getActiveInstagramToken();
        if (current == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "No Instagram token configured to extend.");
        }

        try {
            // Meta Graph long-lived token refresh. Requires a still-valid current token.
            String url = "https://graph.instagram.com/refresh_access_token"
                    + "?grant_type=ig_refresh_token"
                    + "&access_token=" + URLEncoder.encode(current, StandardCharsets.UTF_8);
            HttpRequest request = HttpRequest.newBuilder(URI.create(url))
                    .timeout(HTTP_REQUEST_TIMEOUT)
                    .GET()
                    .build();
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

            // expires_in is seconds from now. Stored on the Key Vault secret properties.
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

    // Env wins when set (same rule as KeyVaultSecretStore). Otherwise vault.
    private String resolveSource(String secretName) {
        String envKey = switch (secretName) {
            case OPENROUTER_SECRET_NAME -> "OPENROUTER_API_KEY";
            case INSTAGRAM_SECRET_NAME -> "INSTAGRAM_ACCESS_TOKEN";
            default -> null;
        };
        if (envKey != null) {
            String value = environment.getProperty(envKey);
            if (value != null && !value.isBlank()) {
                return "env";
            }
        }
        return "vault";
    }
}
