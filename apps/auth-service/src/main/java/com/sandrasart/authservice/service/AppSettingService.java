package com.sandrasart.authservice.service;

import com.sandrasart.authservice.dto.AISettingsResponse;
import com.sandrasart.authservice.entity.AppSetting;
import com.sandrasart.authservice.repository.AppSettingRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

// Manages the rotatable OpenRouter API key stored in app_settings.
// Falls back to the OPENROUTER_API_KEY env var when no DB value has been set yet.
@Service
public class AppSettingService {

    private static final String OPENROUTER_KEY = "openrouter_api_key";

    private final AppSettingRepository repository;
    private final String envFallbackKey;

    public AppSettingService(
            AppSettingRepository repository,
            @Value("${app.openrouter.api-key:}") String envFallbackKey) {
        this.repository = repository;
        this.envFallbackKey = envFallbackKey;
    }

    // Used internally by other services (via the internal endpoint) to get the
    // real key for making OpenRouter calls. DB value wins over env fallback.
    public String getActiveKey() {
        String dbValue = repository.findBySettingKey(OPENROUTER_KEY)
                .map(AppSetting::getSettingValue)
                .filter(value -> value != null && !value.isBlank())
                .orElse(null);
        if (dbValue != null) return dbValue;
        return envFallbackKey != null && !envFallbackKey.isBlank() ? envFallbackKey : null;
    }

    // Admin-facing masked view — never returns the real key value.
    public AISettingsResponse getMaskedSettings() {
        String active = getActiveKey();
        if (active == null || active.isBlank()) {
            return new AISettingsResponse(false, null);
        }
        String last4 = active.length() > 4 ? active.substring(active.length() - 4) : active;
        return new AISettingsResponse(true, "••••" + last4);
    }

    // Rotates the key — always writes to the DB, taking precedence over the env var from now on.
    public AISettingsResponse rotateKey(String newKey) {
        AppSetting setting = repository.findBySettingKey(OPENROUTER_KEY)
                .orElseGet(() -> {
                    AppSetting fresh = new AppSetting();
                    fresh.setSettingKey(OPENROUTER_KEY);
                    return fresh;
                });
        setting.setSettingValue(newKey);
        setting.setUpdatedAt(LocalDateTime.now());
        repository.save(setting);
        return getMaskedSettings();
    }
}