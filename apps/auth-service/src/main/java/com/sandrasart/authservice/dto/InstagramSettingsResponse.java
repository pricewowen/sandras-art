package com.sandrasart.authservice.dto;

// Admin-facing Instagram Graph token status for Studio settings.
// Never exposes the real token. Desk UI shows configured, mask, source, expiry, and refresh hint.
public class InstagramSettingsResponse {

    // True when Key Vault has a non-blank instagram-access-token secret.
    private final boolean configured;

    // Full mask string shown in the desk UI. Never contains real token characters.
    private final String maskedToken;

    // "vault" when Key Vault holds the token, or "none" when unset.
    private final String source;

    // ISO-8601 expiry when known from Meta refresh. Null when unknown after a fresh paste.
    private final String expiresAt;

    // True when expiry is missing, past, or within about 7 days. Desk can prompt Extend.
    private final boolean refreshRecommended;

    // Builds the masked response returned by GET, PATCH, and POST extend Instagram settings.
    public InstagramSettingsResponse(
            boolean configured,
            String maskedToken,
            String source,
            String expiresAt,
            boolean refreshRecommended) {
        this.configured = configured;
        this.maskedToken = maskedToken;
        this.source = source;
        this.expiresAt = expiresAt;
        this.refreshRecommended = refreshRecommended;
    }

    public boolean isConfigured() { return configured; }
    public String getMaskedToken() { return maskedToken; }
    public String getSource() { return source; }
    public String getExpiresAt() { return expiresAt; }
    public boolean isRefreshRecommended() { return refreshRecommended; }
}
