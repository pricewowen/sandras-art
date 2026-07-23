package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Authenticated request to start an email change (customer or admin). */
public class RequestEmailChangeRequest {

    @NotBlank
    @Size(max = 72)
    private String currentPassword;

    @NotBlank
    @Email
    @Size(max = 254)
    private String newEmail;

    public String getCurrentPassword() { return currentPassword; }
    public String getNewEmail() { return newEmail; }

    public void setCurrentPassword(String currentPassword) { this.currentPassword = currentPassword; }
    public void setNewEmail(String newEmail) { this.newEmail = newEmail; }
}
