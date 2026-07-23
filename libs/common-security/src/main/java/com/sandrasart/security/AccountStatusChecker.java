package com.sandrasart.security;

/**
 * Live account enabled check after JWT signature validation.
 * Used so disabling a user in auth_db rejects outstanding tokens.
 */
public interface AccountStatusChecker {

    /**
     * @param email JWT subject (normalized email)
     * @return true when the account exists and is enabled
     */
    boolean isAccountEnabled(String email);
}
