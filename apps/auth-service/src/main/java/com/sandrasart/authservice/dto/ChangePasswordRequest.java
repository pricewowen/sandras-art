package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Current-password gate for PATCH /auth/me/password. */
public class ChangePasswordRequest {

    @NotBlank
    @Size(max = 72)
    private String currentPassword;

    @NotBlank
    @Size(min = 8, max = 72, message = RegisterRequest.PASSWORD_MESSAGE)
    @Pattern(regexp = RegisterRequest.PASSWORD_PATTERN, message = RegisterRequest.PASSWORD_MESSAGE)
    private String newPassword;

    public String getCurrentPassword() { return currentPassword; }
    public String getNewPassword() { return newPassword; }

    public void setCurrentPassword(String currentPassword) { this.currentPassword = currentPassword; }
    public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
}
