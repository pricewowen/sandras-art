package com.sandrasart.security;

/**
 * Fail-closed account status check used when live auth status URL/secret are
 * missing and permissive mode is not explicitly enabled.
 */
// Safe default for JwtAuthFilter when no live checker is wired.
// Every email check returns false, so SecurityContext stays empty.
// Why: missing config must not silently treat accounts as enabled.
// Prefer HttpAccountStatusChecker or CachingAccountStatusChecker in real deployments.
public final class DenyAllAccountStatusChecker implements AccountStatusChecker {

    @Override
    // Always deny. Forces callers to configure a real checker or permissive mode.
    // JwtAuthFilter still sees a valid JWT, but never sets Authentication for this subject.
    public boolean isAccountEnabled(String email) {
        return false;
    }
}
