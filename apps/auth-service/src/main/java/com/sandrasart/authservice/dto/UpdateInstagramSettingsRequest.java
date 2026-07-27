package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.NotBlank;

// Request body for rotating the Instagram Graph access token from Studio settings.
// Goes to AppSettingService.rotateInstagramToken, then Key Vault as instagram-access-token.
public class UpdateInstagramSettingsRequest {

    // Long-lived Meta token pasted by an admin. Expiry stays null until Extend runs.
    @NotBlank
    private String accessToken;

    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
}
