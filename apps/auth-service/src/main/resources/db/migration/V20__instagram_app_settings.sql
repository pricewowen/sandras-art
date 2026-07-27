-- Seed Instagram Graph token rows (encrypted value + plaintext expiry ISO).
-- Env INSTAGRAM_ACCESS_TOKEN remains a fallback until an admin saves a token in Studio settings.
INSERT INTO app_settings (setting_key, setting_value)
VALUES ('instagram_access_token', NULL)
ON CONFLICT (setting_key) DO NOTHING;

INSERT INTO app_settings (setting_key, setting_value)
VALUES ('instagram_token_expires_at', NULL)
ON CONFLICT (setting_key) DO NOTHING;
