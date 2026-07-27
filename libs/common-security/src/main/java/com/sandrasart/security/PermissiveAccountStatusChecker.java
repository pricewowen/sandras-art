package com.sandrasart.security;

/**
 * No remote check. Used when account-status URL is not configured.
 */
// Opt-in fallback that skips the live auth-service hop.
// Trusts the JWT path alone once signature and issued enabled claim pass.
// Only use when operators explicitly allow this mode.
// Prefer DenyAll over this when live URL or secret is missing in production.
public final class PermissiveAccountStatusChecker implements AccountStatusChecker {

    @Override
    // Treats any non-blank email subject as enabled without calling auth-service.
    // Disabled accounts keep access until the JWT expires when this checker is wired.
    public boolean isAccountEnabled(String email) {
        return email != null && !email.isBlank();
    }
}
