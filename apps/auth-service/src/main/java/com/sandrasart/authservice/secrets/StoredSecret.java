package com.sandrasart.authservice.secrets;

import java.time.OffsetDateTime;

// One secret value plus optional Key Vault expiry. Never log the value field.
// expiresOn is set by Instagram Meta refresh. OpenRouter keys usually leave it null.
public record StoredSecret(String value, OffsetDateTime expiresOn) {
}
