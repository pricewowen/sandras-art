package com.sandrasart.authservice.secrets;

import java.time.OffsetDateTime;
import java.util.Optional;

// Single source of truth for admin-rotatable third-party secrets (Key Vault).
public interface SecretStore {

    Optional<StoredSecret> getSecret(String name);

    void setSecret(String name, String value, OffsetDateTime expiresOn);

    default void setSecret(String name, String value) {
        setSecret(name, value, null);
    }
}
