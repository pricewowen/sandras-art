-- Generic key/value store for admin-rotatable settings (e.g. OpenRouter API key).
-- Key-value design so future settings don't require a new migration each time.
CREATE TABLE app_settings (
                              id BIGSERIAL PRIMARY KEY,
                              setting_key VARCHAR(100) NOT NULL UNIQUE,
                              setting_value TEXT,
                              updated_at TIMESTAMP NOT NULL DEFAULT now()
);

-- Seed the OpenRouter key row as empty; falls back to the OPENROUTER_API_KEY
-- env var at the application layer until an admin rotates it in via the UI.
INSERT INTO app_settings (setting_key, setting_value) VALUES ('openrouter_api_key', NULL);