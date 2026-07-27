-- V9: Customer-facing order number (SO + hex, Sandra Order).
-- Internal BIGSERIAL id stays for joins. Public code is what account URLs show.

ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS public_code VARCHAR(16);

-- Deterministic backfill from primary key so re-runs stay stable and unique.
UPDATE shop_orders
SET public_code = 'SO' || upper(substr(md5('shop-order-' || id::text), 1, 11))
WHERE public_code IS NULL OR btrim(public_code) = '';

ALTER TABLE shop_orders
    ALTER COLUMN public_code SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uk_shop_orders_public_code
    ON shop_orders (public_code);
