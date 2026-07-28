package com.sandrasart.authservice.dto;

// Admin-facing Instagram Graph token status for Studio settings.
// Never exposes the real token. Desk UI shows configured, source, and rotate guidance.
public class InstagramSettingsResponse {

    // True when Key Vault or local env has a non-blank instagram-access-token.
    private final boolean configured;

    // "vault" | "env" | "none"
    private final String source;

    public InstagramSettingsResponse(boolean configured, String source) {
        this.configured = configured;
        this.source = source;
    }

    public boolean isConfigured() { return configured; }
    public String getSource() { return source; }
}
