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

    // Loads a secret by name. Missing secret becomes empty Optional, not an error.
    // Transient Key Vault failures become 502 for the admin desk.
    @Override
    public Optional<StoredSecret> getSecret(String name) {
        if (client == null) {
            return Optional.empty();
        }
        try {
            KeyVaultSecret secret = client.getSecret(name);
            if (secret == null || secret.getValue() == null || secret.getValue().isBlank()) {
                return Optional.empty();
            }
            // Instagram extend stores Meta expiry on secret properties.
            OffsetDateTime expires = null;
            SecretProperties props = secret.getProperties();
            if (props != null) {
                expires = props.getExpiresOn();
            }
            return Optional.of(new StoredSecret(secret.getValue(), expires));
        } catch (ResourceNotFoundException e) {
            // Secret name not present yet. Desk shows configured false.
            return Optional.empty();
        } catch (Exception e) {
            log.warn("[KEY VAULT] getSecret failed name={}: {}", name, e.getMessage());
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Studio secrets could not be loaded right now. Try again in a moment.");
        }
    }

    // Creates or updates a secret. Optional expiresOn is written to Key Vault properties.
    @Override
    public void setSecret(String name, String value, OffsetDateTime expiresOn) {
        requireClient();
        try {
            KeyVaultSecret secret = new KeyVaultSecret(name, value);
            if (expiresOn != null) {
                secret.getProperties().setExpiresOn(expiresOn);
            }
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
