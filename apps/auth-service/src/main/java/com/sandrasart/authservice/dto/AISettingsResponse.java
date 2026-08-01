package com.sandrasart.authservice.dto;

// Admin-facing view of the OpenRouter key for Studio settings.
// Never exposes the real value. Desk UI shows configured and source only.
public class AISettingsResponse {

    // True when Key Vault or local env has a non-blank openrouter-api-key.
    private final boolean configured;

    // "vault" | "env" | "none"
    private final String source;

    public AISettingsResponse(boolean configured, String source) {
        this.configured = configured;
        this.source = source;
    }

    public boolean isConfigured() { return configured; }
    public String getSource() { return source; }
}
