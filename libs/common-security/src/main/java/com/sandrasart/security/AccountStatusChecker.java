package com.sandrasart.security;

/**
 * Live account enabled check after JWT signature validation.
 * Used so disabling a user in auth_db rejects outstanding tokens.
 */
// Pluggable hop after JwtValidator accepts the token.
// JwtAuthFilter asks this before putting the subject into SecurityContext.
// Implementations may call auth-service, cache answers, deny all, or allow blank checks.
// Why: the JWT enabled claim is only a hint from mint time. Live status can change sooner.
public interface AccountStatusChecker {

    /**
     * @param email JWT subject (normalized email)
     * @return true when the account exists and is enabled
     */
    // email is the JWT subject from extractSubject, usually the login email.
    // true means the filter may authenticate. false leaves the request anonymous.
    // Fail closed on doubt so a disabled or missing account never stays signed in.
    boolean isAccountEnabled(String email);
}
