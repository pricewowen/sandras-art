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
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.Optional;

// Azure Key Vault-backed SecretStore. Local uses DefaultAzureCredential after az login.
// Azure App Service uses Managed Identity. Config holds the vault URI only, never secret values.
// Local-only fallback: when Key Vault has no value, read OPENROUTER_API_KEY / INSTAGRAM_ACCESS_TOKEN
// from the Spring Environment (root .env). Do not set those in Azure App Settings for production.
@Component
public class KeyVaultSecretStore implements SecretStore {

    private static final Logger log = LoggerFactory.getLogger(KeyVaultSecretStore.class);

    static final String OPENROUTER_SECRET_NAME = "openrouter-api-key";
    static final String INSTAGRAM_SECRET_NAME = "instagram-access-token";

    // Null when app.keyvault.uri is blank. Reads then try env fallback. Writes then fail closed.
    private final SecretClient client;
    // Root .env and process env for local Studio keys when Key Vault is empty or unconfigured.
    private final Environment environment;

    // Builds the SecretClient from AZURE_KEY_VAULT_URI / app.keyvault.uri when present.
    public KeyVaultSecretStore(
            @Value("${app.keyvault.uri:}") String vaultUri,
            Environment environment) {
        this.environment = environment;
        if (vaultUri == null || vaultUri.isBlank()) {
            this.client = null;
            log.warn(
                    "[KEY VAULT] app.keyvault.uri is blank. "
                            + "Local OPENROUTER_API_KEY / INSTAGRAM_ACCESS_TOKEN env fallbacks still work");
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
    // Local .env wins when set so DefaultAzureCredential / Key Vault hangs do not
    // block homepage Instagram or desk AI during local development.
    // Otherwise prefer Key Vault; empty or failed vault reads return empty (no env left).
    @Override
    public Optional<StoredSecret> getSecret(String name) {
        Optional<StoredSecret> fromEnv = readEnvFallback(name);
        if (fromEnv.isPresent()) {
            return fromEnv;
        }
        return readVault(name);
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

    private Optional<StoredSecret> readVault(String name) {
        if (client == null) {
            return Optional.empty();
        }
        try {
            // Bound vault I/O so a stuck DefaultAzureCredential cannot hang internal callers.
            return java.util.concurrent.CompletableFuture
                    .supplyAsync(() -> readVaultUnbounded(name))
                    .orTimeout(5, java.util.concurrent.TimeUnit.SECONDS)
                    .exceptionally(ex -> {
                        log.warn(
                                "[KEY VAULT] getSecret timed out or failed name={}: {}",
                                name,
                                ex.getMessage());
                        return Optional.empty();
                    })
                    .join();
        } catch (Exception e) {
            log.warn("[KEY VAULT] getSecret failed name={}: {}", name, e.getMessage());
            return Optional.empty();
        }
    }

    private Optional<StoredSecret> readVaultUnbounded(String name) {
        try {
            KeyVaultSecret secret = client.getSecret(name);
            if (secret == null || secret.getValue() == null || secret.getValue().isBlank()) {
                return Optional.empty();
            }
            OffsetDateTime expires = null;
            SecretProperties props = secret.getProperties();
            if (props != null) {
                expires = props.getExpiresOn();
            }
            return Optional.of(new StoredSecret(secret.getValue(), expires));
        } catch (ResourceNotFoundException e) {
            return Optional.empty();
        } catch (Exception e) {
            // Local often has AZURE_KEY_VAULT_URI set but no az login.
            log.warn(
                    "[KEY VAULT] getSecret failed name={}: {}.",
                    name,
                    e.getMessage());
            return Optional.empty();
        }
    }

    // Local/dev only. Values come from root .env via Spring config import, not Azure App Settings.
    private Optional<StoredSecret> readEnvFallback(String name) {
        String envKey = switch (name) {
            case OPENROUTER_SECRET_NAME -> "OPENROUTER_API_KEY";
            case INSTAGRAM_SECRET_NAME -> "INSTAGRAM_ACCESS_TOKEN";
            default -> null;
        };
        if (envKey == null) {
            return Optional.empty();
        }
        String value = environment.getProperty(envKey);
        if (value == null || value.isBlank()) {
            return Optional.empty();
        }
        log.info("[KEY VAULT] Using local env fallback for {}", name);
        return Optional.of(new StoredSecret(value.trim(), null));
    }

    // Blocks writes when vault URI was never configured. Desk gets 503.
    // Local keys stay in .env instead of Studio save when Key Vault is unset.
    private void requireClient() {
        if (client == null) {
            log.warn(
                    "[KEY VAULT] setSecret blocked. app.keyvault.uri is blank "
                            + "(set AZURE_KEY_VAULT_URI, or use OPENROUTER_API_KEY / "
                            + "INSTAGRAM_ACCESS_TOKEN in local .env)");
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Studio secrets are unavailable right now. For local use, set "
                            + "OPENROUTER_API_KEY or INSTAGRAM_ACCESS_TOKEN in .env, "
                            + "or configure AZURE_KEY_VAULT_URI.");
        }
    }
}
