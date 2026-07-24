package com.sandrasart.security;

/**
 * Fail-closed account status check used when live auth status URL/secret are
 * missing and permissive mode is not explicitly enabled.
 */
public final class DenyAllAccountStatusChecker implements AccountStatusChecker {

    @Override
    public boolean isAccountEnabled(String email) {
        return false;
    }
}
