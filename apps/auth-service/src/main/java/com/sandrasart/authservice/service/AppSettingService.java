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
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;

// Admin-rotatable OpenRouter + Instagram secrets via Azure Key Vault (single SoT).
// Desk AI enable toggle lives in app_settings (non-secret metadata).
@Service
public class AppSettingService {

    private static final Logger log = LoggerFactory.getLogger(AppSettingService.class);

    static final String OPENROUTER_SECRET_NAME = "openrouter-api-key";
    static final String INSTAGRAM_SECRET_NAME = "instagram-access-token";
    static final String AI_ASSISTANCE_ENABLED_KEY = "ai_assistance_enabled";
    private static final long REFRESH_RECOMMENDED_DAYS = 7L;

    private final SecretStore secretStore;
    private final AppSettingRepository appSettingRepository;
    private final ObjectMapper objectMapper;
    private final boolean aiAssistanceEnabledDefault;
    private final HttpClient httpClient = HttpClient.newHttpClient();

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

    public String getActiveKey() {
        return secretStore.getSecret(OPENROUTER_SECRET_NAME)
                .map(StoredSecret::value)
                .filter(v -> v != null && !v.isBlank())
                .orElse(null);
    }

    // Studio SoT when a row is set; otherwise AI_ADMIN_ASSISTANCE_ENABLED / property default.
    public boolean isAiAssistanceEnabled() {
        return appSettingRepository.findBySettingKey(AI_ASSISTANCE_ENABLED_KEY)
                .map(AppSetting::getSettingValue)
                .filter(v -> v != null && !v.isBlank())
                .map(v -> Boolean.parseBoolean(v.trim()))
                .orElse(aiAssistanceEnabledDefault);
    }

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

    public AISettingsResponse getMaskedSettings() {
        boolean enabled = isAiAssistanceEnabled();
        return secretStore.getSecret(OPENROUTER_SECRET_NAME)
                .filter(s -> s.value() != null && !s.value().isBlank())
                .map(s -> new AISettingsResponse(true, maskSecret(), "vault", enabled))
                .orElseGet(() -> new AISettingsResponse(false, null, "none", enabled));
    }

    public AISettingsResponse rotateKey(String newKey) {
        secretStore.setSecret(OPENROUTER_SECRET_NAME, newKey.trim());
        return getMaskedSettings();
    }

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
            secretStore.setSecret(OPENROUTER_SECRET_NAME, apiKey.trim());
        }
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
                    return buildInstagramResponse(true, maskSecret(), "vault", expiresAt);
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

    // Never expose any characters of the secret to the desk UI.
    private static String maskSecret() {
        return "••••••••••••••••";
    }
}
