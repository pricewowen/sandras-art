package com.sandrasart.authservice.dto;

// PATCH body for Studio AI settings at /admin/settings/ai.
// Either field may be sent alone. Both null becomes 400 in AppSettingService.
public class UpdateAISettingsRequest {

    // Optional OpenRouter API key. When present, goes to Key Vault as openrouter-api-key.
    private String apiKey;

    // Optional desk AI help toggle. When present, saved in app_settings as ai_assistance_enabled.
    private Boolean enabled;

    public String getApiKey() { return apiKey; }
    public void setApiKey(String apiKey) { this.apiKey = apiKey; }

    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
}
