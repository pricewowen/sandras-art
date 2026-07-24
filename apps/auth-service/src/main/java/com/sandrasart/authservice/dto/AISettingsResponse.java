package com.sandrasart.authservice.dto;

// Admin-facing view of the OpenRouter key — never exposes the real value,
// only whether one is configured, its last 4 characters, and where it came from.
public class AISettingsResponse {
    private final boolean configured;
    private final String maskedKey;
    /** "db", "env", or "none" — where the active key is resolved from. */
    private final String source;

    public AISettingsResponse(boolean configured, String maskedKey, String source) {
        this.configured = configured;
        this.maskedKey = maskedKey;
        this.source = source;
    }

    public boolean isConfigured() { return configured; }
    public String getMaskedKey() { return maskedKey; }
    public String getSource() { return source; }
}
