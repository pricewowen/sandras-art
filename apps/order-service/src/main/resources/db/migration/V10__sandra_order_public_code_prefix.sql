-- Rename legacy Fiverr-style FO… prefixes to Sandra Order (SO…).
-- Safe on fresh installs where V9 already wrote SO… (no matching FO rows).

UPDATE shop_orders
SET public_code = 'SO' || substr(public_code, 3)
WHERE public_code ~* '^FO[0-9A-Fa-f]{11}$';
