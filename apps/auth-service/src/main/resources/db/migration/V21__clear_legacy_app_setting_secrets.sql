-- OpenRouter / Instagram secrets moved to Azure Key Vault (Studio settings).
-- Clear legacy encrypted ciphertext rows; table may remain for future non-secret metadata.
DELETE FROM app_settings
WHERE setting_key IN (
    'openrouter_api_key',
    'instagram_access_token',
    'instagram_token_expires_at'
);
