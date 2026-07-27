package com.sandrasart.authservice.secrets;

import java.time.OffsetDateTime;

// One Key Vault secret value plus optional expiry. Never log the value field.
// AppSettingService and internal AI settings read this after SecretStore.getSecret.
// expiresOn is set by Instagram Meta token refresh. OpenRouter keys usually leave it null.
// Desk JSON may show configured true and expiresOn without ever returning the raw value.
public record StoredSecret(String value, OffsetDateTime expiresOn) {
}
