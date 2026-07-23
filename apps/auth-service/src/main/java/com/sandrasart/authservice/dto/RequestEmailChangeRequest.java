package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/me/email-change, JWT required
public class RequestEmailChangeRequest {

    // Proves caller knows current password before change token is issued
    @NotBlank
    @Size(max = 72)
    private String currentPassword;

    // Proposed email, confirm link is sent here not to old inbox
    @NotBlank
    @Email
    @Size(max = 254)
    private String newEmail;

    public String getCurrentPassword() { return currentPassword; }
    public String getNewEmail() { return newEmail; }

    public void setCurrentPassword(String currentPassword) { this.currentPassword = currentPassword; }
    public void setNewEmail(String newEmail) { this.newEmail = newEmail; }
}
