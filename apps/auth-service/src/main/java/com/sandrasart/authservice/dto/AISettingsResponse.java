package com.sandrasart.authservice.dto;

// Admin-facing view of the OpenRouter key — never exposes the real value,
// only whether one is configured and its last 4 characters for confirmation.
public class AISettingsResponse {
    private final boolean configured;
    private final String maskedKey;

    public AISettingsResponse(boolean configured, String maskedKey) {
        this.configured = configured;
        this.maskedKey = maskedKey;
    }

    public boolean isConfigured() { return configured; }
    public String getMaskedKey() { return maskedKey; }
}