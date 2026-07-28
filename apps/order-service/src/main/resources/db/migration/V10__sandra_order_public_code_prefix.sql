-- V10: Rename legacy FO… prefixes to Sandra Order (SO…).
-- Safe on fresh installs where V9 already wrote SO… (no matching FO rows).
-- Keeps the hex suffix, swaps only the two-letter prefix.

UPDATE shop_orders
SET public_code = 'SO' || substr(public_code, 3)
WHERE public_code ~* '^FO[0-9A-Fa-f]{11}$';
