-- V7: Stronger bcrypt hash for the seeded sandra admin password.
-- Keeps auth_db in sync with the documented local Admin123! style credentials.
UPDATE admin
SET admin_password_hash = '$2b$10$OOEUO8j4HtunCj9GvXlQJ.O4NL1t864wt9jwbBt0ASzfzt5RNETKa',
    updated_at = NOW()
WHERE admin_email = 'admin@sandrasart.ca';
