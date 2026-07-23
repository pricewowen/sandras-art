package com.sandrasart.security;

/**
 * No remote check. Used when account-status URL is not configured.
 */
public final class PermissiveAccountStatusChecker implements AccountStatusChecker {

    @Override
    public boolean isAccountEnabled(String email) {
        return email != null && !email.isBlank();
    }
}
