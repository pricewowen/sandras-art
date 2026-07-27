-- V21: OpenRouter and Instagram secrets moved to Azure Key Vault (Studio settings).
-- Clear legacy encrypted ciphertext rows. Table may remain for non-secret metadata.
DELETE FROM app_settings
WHERE setting_key IN (
    'openrouter_api_key',
    'instagram_access_token',
    'instagram_token_expires_at'
);
