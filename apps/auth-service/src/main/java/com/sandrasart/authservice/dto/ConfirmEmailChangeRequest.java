package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Public confirmation of a pending email change via emailed token. */
public class ConfirmEmailChangeRequest {

    @NotBlank
    @Size(max = 255)
    private String token;

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
}
