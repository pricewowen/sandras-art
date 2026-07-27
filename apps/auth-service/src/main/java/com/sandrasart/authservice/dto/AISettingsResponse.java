package com.sandrasart.authservice.dto;

// Admin-facing view of the OpenRouter key for Studio settings.
// Never exposes the real value. Desk UI shows configured, mask, source, and enabled only.
public class AISettingsResponse {

    // True when Key Vault has a non-blank openrouter-api-key secret.
    private final boolean configured;

    // Full mask string shown in the desk UI. Never contains real key characters.
    private final String maskedKey;

    // "vault" when Key Vault holds the key, or "none" when unset.
    private final String source;

    // Desk AI help toggle. Comes from app_settings, or the env default when unset.
    private final boolean enabled;

    // Builds the masked response returned by GET and PATCH /admin/settings/ai.
    public AISettingsResponse(
            boolean configured, String maskedKey, String source, boolean enabled) {
        this.configured = configured;
        this.maskedKey = maskedKey;
        this.source = source;
        this.enabled = enabled;
    }

    public boolean isConfigured() { return configured; }
    public String getMaskedKey() { return maskedKey; }
    public String getSource() { return source; }
    public boolean isEnabled() { return enabled; }
}
