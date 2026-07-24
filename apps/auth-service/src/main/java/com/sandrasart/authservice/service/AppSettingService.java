package com.sandrasart.authservice.service;

import com.sandrasart.authservice.dto.AISettingsResponse;
import com.sandrasart.authservice.entity.AppSetting;
import com.sandrasart.authservice.repository.AppSettingRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

// Manages the rotatable OpenRouter API key stored in app_settings.
// Values are encrypted at rest (AES-GCM) — never stored or logged as plaintext.
// Falls back to the OPENROUTER_API_KEY env var when no DB value has been set yet.
@Service
public class AppSettingService {

    private static final String OPENROUTER_KEY = "openrouter_api_key";

    private final AppSettingRepository repository;
    private final AppSettingEncryption encryption;
    private final String envFallbackKey;

    public AppSettingService(
            AppSettingRepository repository,
            AppSettingEncryption encryption,
            @Value("${app.openrouter.api-key:}") String envFallbackKey) {
        this.repository = repository;
        this.encryption = encryption;
        this.envFallbackKey = envFallbackKey;
    }

    // Used internally by other services (via the internal endpoint) to get the
    // real key for making OpenRouter calls. DB value (decrypted) wins over env fallback.
    public String getActiveKey() {
        String dbValue = repository.findBySettingKey(OPENROUTER_KEY)
                .map(AppSetting::getSettingValue)
                .filter(value -> value != null && !value.isBlank())
                .map(encryption::decrypt)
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

    // Rotates the key — encrypts before writing, always overriding the env var from now on.
    public AISettingsResponse rotateKey(String newKey) {
        String encrypted = encryption.encrypt(newKey);
        AppSetting setting = repository.findBySettingKey(OPENROUTER_KEY)
                .orElseGet(() -> {
                    AppSetting fresh = new AppSetting();
                    fresh.setSettingKey(OPENROUTER_KEY);
                    return fresh;
                });
        setting.setSettingValue(encrypted);
        setting.setUpdatedAt(LocalDateTime.now());
        repository.save(setting);
        return getMaskedSettings();
    }
}