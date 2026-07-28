package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.NotBlank;

// PATCH body for Studio AI settings at /admin/settings/ai (SUPER_ADMIN).
// Rotates the OpenRouter key in Key Vault. Desk AI is always on — no enable toggle.
public class UpdateAISettingsRequest {

    // OpenRouter API key. Required on PATCH. Goes to Key Vault as openrouter-api-key.
    @NotBlank
    private String apiKey;

    public String getApiKey() { return apiKey; }
    public void setApiKey(String apiKey) { this.apiKey = apiKey; }
}
