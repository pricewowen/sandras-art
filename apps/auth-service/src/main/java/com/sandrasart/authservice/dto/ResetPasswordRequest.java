package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// DTO for customer password reset — accepts token and new password
public class ResetPasswordRequest {

    @NotBlank
    @Size(max = 255)
    private String token;

    @NotBlank
    @Size(min = 8, max = 72, message = RegisterRequest.PASSWORD_MESSAGE)
    @Pattern(regexp = RegisterRequest.PASSWORD_PATTERN, message = RegisterRequest.PASSWORD_MESSAGE)
    private String newPassword;

    public String getToken() { return token; }
    public String getNewPassword() { return newPassword; }

    public void setToken(String token) { this.token = token; }
    public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
}
