package com.sandrasart.authservice.dto;

// Admin-facing Instagram Graph token status — never exposes the real token.
public class InstagramSettingsResponse {
    private final boolean configured;
    private final String maskedToken;
    /** "db", "env", or "none". */
    private final String source;
    /** ISO-8601 expiry when known from Meta refresh or admin paste; null if unknown. */
    private final String expiresAt;
    /** True when expiry is missing, past, or within ~7 days. */
    private final boolean refreshRecommended;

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
