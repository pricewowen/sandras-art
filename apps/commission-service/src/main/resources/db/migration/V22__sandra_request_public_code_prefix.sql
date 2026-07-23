-- Rename legacy Fiverr-style FR… prefixes to Sandra Request (SR…).
-- Safe on fresh installs where V20 already wrote SR… (no matching FR rows).

UPDATE commission_requests
SET public_code = 'SR' || substr(public_code, 3)
WHERE public_code ~* '^FR[0-9A-Fa-f]{11}$';
