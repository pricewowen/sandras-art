package com.sandrasart.authservice.secrets;

import java.time.OffsetDateTime;
import java.util.Optional;

// Single source of truth for admin-rotatable third-party secrets (Azure Key Vault).
// OpenRouter and Instagram values live here. Desk routes mask them. Internal routes return them.
public interface SecretStore {

    // Loads a named secret. Empty when missing or vault is unconfigured.
    Optional<StoredSecret> getSecret(String name);

    // Creates or updates a named secret. expiresOn may be null (for example a fresh Instagram paste).
    void setSecret(String name, String value, OffsetDateTime expiresOn);

    // Convenience overload when no Key Vault expiry property is needed (OpenRouter key).
    default void setSecret(String name, String value) {
        setSecret(name, value, null);
    }
}
