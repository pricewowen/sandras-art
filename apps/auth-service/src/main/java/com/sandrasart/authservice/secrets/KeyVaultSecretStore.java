package com.sandrasart.authservice.secrets;

import com.azure.core.exception.ResourceNotFoundException;
import com.azure.identity.DefaultAzureCredentialBuilder;
import com.azure.security.keyvault.secrets.SecretClient;
import com.azure.security.keyvault.secrets.SecretClientBuilder;
import com.azure.security.keyvault.secrets.models.KeyVaultSecret;
import com.azure.security.keyvault.secrets.models.SecretProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.Optional;

// Azure Key Vault-backed SecretStore. Local uses DefaultAzureCredential after az login.
// Azure App Service uses Managed Identity. Config holds the vault URI only, never secret values.
@Component
public class KeyVaultSecretStore implements SecretStore {

    private static final Logger log = LoggerFactory.getLogger(KeyVaultSecretStore.class);

    // Null when app.keyvault.uri is blank. Reads then return empty. Writes then fail closed.
    private final SecretClient client;

    // Builds the SecretClient from AZURE_KEY_VAULT_URI / app.keyvault.uri when present.
    public KeyVaultSecretStore(@Value("${app.keyvault.uri:}") String vaultUri) {
        if (vaultUri == null || vaultUri.isBlank()) {
            this.client = null;
            log.warn("[KEY VAULT] app.keyvault.uri is blank. Studio secrets and AI keys unavailable");
        } else {
            // DefaultAzureCredential tries Managed Identity in Azure, then az login locally.
            this.client = new SecretClientBuilder()
                    .vaultUrl(vaultUri.trim())
                    .credential(new DefaultAzureCredentialBuilder().build())
                    .buildClient();
            log.info("[KEY VAULT] SecretClient configured for {}", vaultUri.trim());
        }
    }

    // Loads a Studio secret by name such as OpenRouter or Instagram tokens.
    // AppSettingService and internal AI settings call this. Values never sit in auth_db.
    // Missing secret becomes empty Optional, not an error. Desk then shows configured false.
    // Transient Key Vault failures become 502 so the admin desk can retry.
    @Override
    public Optional<StoredSecret> getSecret(String name) {
        // Soft empty when vault URI was never set. Callers treat that as not configured.
        if (client == null) {
            return Optional.empty();
        }
        try {
            KeyVaultSecret secret = client.getSecret(name);
            if (secret == null || secret.getValue() == null || secret.getValue().isBlank()) {
                return Optional.empty();
            }
            // Instagram token extend stores Meta expiry on Key Vault secret properties.
            OffsetDateTime expires = null;
            SecretProperties props = secret.getProperties();
            if (props != null) {
                expires = props.getExpiresOn();
            }
            // StoredSecret goes back to AppSettingService, then optional masking for desk JSON.
            return Optional.of(new StoredSecret(secret.getValue(), expires));
        } catch (ResourceNotFoundException e) {
            // Secret name not present yet. Desk shows configured false without throwing.
            return Optional.empty();
        } catch (Exception e) {
            // Hard fail on network or permission errors so ops notice Key Vault is unhealthy.
            log.warn("[KEY VAULT] getSecret failed name={}: {}", name, e.getMessage());
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Studio secrets could not be loaded right now. Try again in a moment.");
        }
    }

    // Creates or updates a Studio secret. Desk save flows call this after role checks.
    // Optional expiresOn is written to Key Vault properties for Instagram token lifetime.
    @Override
    public void setSecret(String name, String value, OffsetDateTime expiresOn) {
        // Throws 503 when AZURE_KEY_VAULT_URI is blank so writes never pretend to succeed.
        requireClient();
        try {
            KeyVaultSecret secret = new KeyVaultSecret(name, value);
            if (expiresOn != null) {
                // Meta long-lived token expiry travels with the secret for Studio display.
                secret.getProperties().setExpiresOn(expiresOn);
            }
            // Upsert in Key Vault. Peer AISettingsClient will see the new key on next cache miss.
            client.setSecret(secret);
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception e) {
            log.warn("[KEY VAULT] setSecret failed name={}: {}", name, e.getMessage());
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Studio secrets could not be saved right now. Try again in a moment.");
        }
    }

    // Blocks writes when vault URI was never configured. Desk gets 503.
    private void requireClient() {
        if (client == null) {
            log.warn("[KEY VAULT] setSecret blocked. app.keyvault.uri is blank (set AZURE_KEY_VAULT_URI and restart auth-service)");
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Studio secrets are unavailable right now. Try again later or contact support.");
        }
    }
}
