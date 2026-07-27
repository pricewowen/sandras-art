-- V7: Stronger dev admin password (keeps DB in sync with application.properties).

UPDATE admin
SET admin_password_hash = '$2b$10$OOEUO8j4HtunCj9GvXlQJ.O4NL1t864wt9jwbBt0ASzfzt5RNETKa',
    updated_at = NOW()
WHERE admin_email = 'admin@sandrasart.ca';
