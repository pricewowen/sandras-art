-- V22: Non-secret Studio toggle for desk AI help.
-- NULL setting_value means fall back to AI_ADMIN_ASSISTANCE_ENABLED env default.
INSERT INTO app_settings (setting_key, setting_value)
VALUES ('ai_assistance_enabled', NULL)
ON CONFLICT (setting_key) DO NOTHING;
