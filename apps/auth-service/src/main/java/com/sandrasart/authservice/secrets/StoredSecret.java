package com.sandrasart.authservice.secrets;

import java.time.OffsetDateTime;

// One secret value plus optional Key Vault expiry (never log the value).
public record StoredSecret(String value, OffsetDateTime expiresOn) {
}
