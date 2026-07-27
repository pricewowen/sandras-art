package com.sandrasart.authservice.dto;

// PATCH body for Studio AI settings. Either field may be sent alone.
public class UpdateAISettingsRequest {

    /** Optional OpenRouter API key to rotate in Key Vault. */
    private String apiKey;

    /** Optional desk AI help toggle persisted in app_settings. */
    private Boolean enabled;

    public String getApiKey() { return apiKey; }
    public void setApiKey(String apiKey) { this.apiKey = apiKey; }

    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
}
