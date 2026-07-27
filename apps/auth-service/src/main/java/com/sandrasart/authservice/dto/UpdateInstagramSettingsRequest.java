package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.NotBlank;

// Request body for rotating the Instagram Graph access token from Studio settings.
public class UpdateInstagramSettingsRequest {

    @NotBlank
    private String accessToken;

    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
}
