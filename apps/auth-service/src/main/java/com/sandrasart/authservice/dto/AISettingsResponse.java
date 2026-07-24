package com.sandrasart.authservice.dto;

// Admin-facing view of the OpenRouter key — never exposes the real value,
// only whether one is configured, a full mask, where it came from, and the desk AI toggle.
public class AISettingsResponse {
    private final boolean configured;
    private final String maskedKey;
    /** "vault" or "none" — where the active key is resolved from. */
    private final String source;
    /** Desk AI help enabled (Studio SoT; env default when unset in DB). */
    private final boolean enabled;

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
