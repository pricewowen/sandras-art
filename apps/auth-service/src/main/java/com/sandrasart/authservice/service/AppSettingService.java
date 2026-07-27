package com.sandrasart.authservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sandrasart.authservice.dto.AISettingsResponse;
import com.sandrasart.authservice.dto.InstagramSettingsResponse;
import com.sandrasart.authservice.entity.AppSetting;
import com.sandrasart.authservice.repository.AppSettingRepository;
import com.sandrasart.authservice.secrets.SecretStore;
import com.sandrasart.authservice.secrets.StoredSecret;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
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
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;

// Admin-rotatable OpenRouter and Instagram secrets via Azure Key Vault (single source of truth).
// Desk AI enable toggle lives in app_settings as non-secret metadata.
// Desk routes return masked views. Internal routes return real secrets to peer services.
@Service
public class AppSettingService {

    private static final Logger log = LoggerFactory.getLogger(AppSettingService.class);

    // Key Vault secret name for the OpenRouter API key used by artwork and commission AI.
    static final String OPENROUTER_SECRET_NAME = "openrouter-api-key";
    // Key Vault secret name for the Instagram Graph long-lived access token.
    static final String INSTAGRAM_SECRET_NAME = "instagram-access-token";
    // app_settings key for the desk AI help on/off toggle.
    static final String AI_ASSISTANCE_ENABLED_KEY = "ai_assistance_enabled";
    // Desk shows refreshRecommended when expiry is within this many days.
    private static final long REFRESH_RECOMMENDED_DAYS = 7L;
    private static final Duration HTTP_CONNECT_TIMEOUT = Duration.ofSeconds(10);
    private static final Duration HTTP_REQUEST_TIMEOUT = Duration.ofSeconds(30);

    // Azure Key Vault client wrapper. Holds OpenRouter and Instagram secret values.
    private final SecretStore secretStore;
    // auth_db app_settings rows for non-secret toggles like AI assistance enabled.
    private final AppSettingRepository appSettingRepository;
    // Parses Meta refresh_access_token JSON when extending Instagram tokens.
    private final ObjectMapper objectMapper;
    // Fallback when no ai_assistance_enabled row exists yet (from ai.admin-assistance.enabled).
    private final boolean aiAssistanceEnabledDefault;
    // Shared HTTP client for Meta Graph refresh calls.
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(HTTP_CONNECT_TIMEOUT)
            .build();

    // Wires Key Vault, app_settings, JSON parsing, and the AI toggle default from config.
    public AppSettingService(
            SecretStore secretStore,
            AppSettingRepository appSettingRepository,
            ObjectMapper objectMapper,
            @Value("${ai.admin-assistance.enabled:true}") boolean aiAssistanceEnabledDefault) {
        this.secretStore = secretStore;
        this.appSettingRepository = appSettingRepository;
        this.objectMapper = objectMapper;
        this.aiAssistanceEnabledDefault = aiAssistanceEnabledDefault;
    }

    // Real OpenRouter key for internal callers (artwork-service, commission-service).
    // Returns null when Key Vault has no value. Never returned on admin desk GET.
    public String getActiveKey() {
        return secretStore.getSecret(OPENROUTER_SECRET_NAME)
                .map(StoredSecret::value)
                .filter(v -> v != null && !v.isBlank())
                .orElse(null);
    }

    // Studio row wins when set. Otherwise uses AI_ADMIN_ASSISTANCE_ENABLED or the property default.
    public boolean isAiAssistanceEnabled() {
        return appSettingRepository.findBySettingKey(AI_ASSISTANCE_ENABLED_KEY)
                .map(AppSetting::getSettingValue)
                .filter(v -> v != null && !v.isBlank())
                .map(v -> Boolean.parseBoolean(v.trim()))
                .orElse(aiAssistanceEnabledDefault);
    }

    // Upserts ai_assistance_enabled in app_settings. Internal AI clients read this next.
    public void setAiAssistanceEnabled(boolean enabled) {
        AppSetting row = appSettingRepository.findBySettingKey(AI_ASSISTANCE_ENABLED_KEY)
                .orElseGet(() -> {
                    AppSetting created = new AppSetting();
                    created.setSettingKey(AI_ASSISTANCE_ENABLED_KEY);
                    return created;
                });
        row.setSettingValue(enabled ? "true" : "false");
        row.setUpdatedAt(LocalDateTime.now());
        appSettingRepository.save(row);
    }

    // Masked desk view for GET /admin/settings/ai. Never includes real key characters.
    public AISettingsResponse getMaskedSettings() {
        boolean enabled = isAiAssistanceEnabled();
        return secretStore.getSecret(OPENROUTER_SECRET_NAME)
                .filter(s -> s.value() != null && !s.value().isBlank())
                .map(s -> new AISettingsResponse(true, maskSecret(), "vault", enabled))
                .orElseGet(() -> new AISettingsResponse(false, null, "none", enabled));
    }

    // PATCH desk AI settings. Rotates Key Vault key and/or updates the enable toggle.
    // At least one of apiKey or enabled must be present.
    public AISettingsResponse updateAiSettings(String apiKey, Boolean enabled) {
        boolean hasKey = apiKey != null && !apiKey.isBlank();
        boolean hasEnabled = enabled != null;
        if (!hasKey && !hasEnabled) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Provide an AI key and/or enabled flag.");
        }
        if (hasEnabled) {
            setAiAssistanceEnabled(enabled);
        }
        if (hasKey) {
            // New key goes to Key Vault. Peer services pick it up on their next internal fetch.
            secretStore.setSecret(OPENROUTER_SECRET_NAME, apiKey.trim());
        }
        return getMaskedSettings();
    }

    // Real Instagram token for internal homepage fetch. Returns null when unset.
    public String getActiveInstagramToken() {
        return secretStore.getSecret(INSTAGRAM_SECRET_NAME)
                .map(StoredSecret::value)
                .filter(v -> v != null && !v.isBlank())
                .orElse(null);
    }

    // Masked desk view for GET /admin/settings/instagram. Includes expiry and refresh hint.
    public InstagramSettingsResponse getMaskedInstagramSettings() {
        return secretStore.getSecret(INSTAGRAM_SECRET_NAME)
                .filter(s -> s.value() != null && !s.value().isBlank())
                .map(s -> {
                    String expiresAt = s.expiresOn() != null ? s.expiresOn().toInstant().toString() : null;
                    return buildInstagramResponse(true, maskSecret(), "vault", expiresAt);
                })
                .orElseGet(() -> buildInstagramResponse(false, null, "none", null));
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

    // Builds the desk DTO and computes refreshRecommended from expiry.
    private InstagramSettingsResponse buildInstagramResponse(
            boolean configured, String masked, String source, String expiresAt) {
        return new InstagramSettingsResponse(
                configured,
                masked,
                source,
                expiresAt,
                isRefreshRecommended(configured, expiresAt));
    }

    // True when configured but expiry is missing, past, or within REFRESH_RECOMMENDED_DAYS.
    private static boolean isRefreshRecommended(boolean configured, String expiresAt) {
        if (!configured) return false;
        // Fresh paste with no Meta expiry should prompt the admin to Extend soon.
        if (expiresAt == null || expiresAt.isBlank()) return true;
        try {
            Instant expiry = Instant.parse(expiresAt.trim());
            Instant threshold = Instant.now().plus(REFRESH_RECOMMENDED_DAYS, ChronoUnit.DAYS);
            return !expiry.isAfter(threshold);
        } catch (Exception e) {
            // Unparseable expiry becomes a refresh recommendation.
            return true;
        }
    }

    // Never expose any characters of the secret to the desk UI.
    private static String maskSecret() {
        return "••••••••••••••••";
    }
}
