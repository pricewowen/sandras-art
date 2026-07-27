package com.sandrasart.security;

/**
 * Live account enabled check after JWT signature validation.
 * Used so disabling a user in auth_db rejects outstanding tokens.
 */
// Pluggable hop after JwtValidator accepts the token.
// JwtAuthFilter asks this before putting the subject into SecurityContext.
// Implementations may call auth-service, cache, deny all, or allow blank checks.
public interface AccountStatusChecker {

    /**
     * @param email JWT subject (normalized email)
     * @return true when the account exists and is enabled
     */
    // email is the JWT subject from extractSubject, usually the login email.
    // true means the filter may authenticate. false leaves the request anonymous.
    boolean isAccountEnabled(String email);
}
