package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.NotBlank;

// Request body for rotating the OpenRouter API key from the admin settings card
public class UpdateAISettingsRequest {

    @NotBlank
    private String apiKey;

    public String getApiKey() { return apiKey; }
    public void setApiKey(String apiKey) { this.apiKey = apiKey; }
}