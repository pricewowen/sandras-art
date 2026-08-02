package com.sandrasart.authservice.dto;

import com.sandrasart.common.Emails;
import com.sandrasart.common.ValidSandrasEmail;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/me/email-change. JWT required.
// Controller verifies currentPassword, then stores EmailChangeToken and emails the new inbox.
// Old email stays active until confirm-email-change succeeds.
public class RequestEmailChangeRequest {

    // Proves the caller knows the current password before a change token is issued.
    @NotBlank
    @Size(max = 72)
    private String currentPassword;

    // Proposed email. Confirm link goes here, not to the old inbox. Applied only after confirm.
    @NotBlank
    @ValidSandrasEmail
    @Size(max = Emails.MAX_LENGTH)
    private String newEmail;

    public String getCurrentPassword() { return currentPassword; }
    public String getNewEmail() { return newEmail; }

    public void setCurrentPassword(String currentPassword) { this.currentPassword = currentPassword; }
    public void setNewEmail(String newEmail) { this.newEmail = Emails.normalize(newEmail); }
}
