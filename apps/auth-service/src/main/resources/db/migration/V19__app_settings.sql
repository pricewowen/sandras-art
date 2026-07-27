-- V19: Generic key/value store for admin-rotatable Studio settings.
-- Key-value design so future settings do not need a new migration each time.
-- Early secrets lived here. V21 clears them after Key Vault move.
CREATE TABLE app_settings (
                              id BIGSERIAL PRIMARY KEY,
                              setting_key VARCHAR(100) NOT NULL UNIQUE,
                              setting_value TEXT,
                              updated_at TIMESTAMP NOT NULL DEFAULT now()
);

-- Seed the OpenRouter key row as empty. App falls back to OPENROUTER_API_KEY
-- env var until an admin rotates a value in Studio settings.
INSERT INTO app_settings (setting_key, setting_value) VALUES ('openrouter_api_key', NULL);
