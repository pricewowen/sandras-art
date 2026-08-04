-- V32: Tokenize legacy medium/style strings into materials/styles and join rows.
-- Caps at 3 tags per artwork. Title-cases names via initcap.
-- Does not seed unused baseline tags (unused = zero joins after prune on write).

-- Materials from artworks.medium (split on comma, slash, ampersand, pipe, plus).
WITH raw AS (
    SELECT
        a.id AS artwork_id,
        initcap(trim(both FROM t.token)) AS name,
        t.ord
    FROM artworks a
    CROSS JOIN LATERAL unnest(
        regexp_split_to_array(
            regexp_replace(coalesce(a.medium, ''), '[/&+|]+', ',', 'g'),
            '\s*,\s*'
        )
    ) WITH ORDINALITY AS t(token, ord)
    WHERE trim(both FROM t.token) <> ''
),
ranked AS (
    SELECT artwork_id, name, ord,
           row_number() OVER (PARTITION BY artwork_id ORDER BY ord) AS rn
    FROM raw
    WHERE name <> ''
),
capped AS (
    SELECT artwork_id, name, rn FROM ranked WHERE rn <= 3
)
INSERT INTO materials (name)
SELECT DISTINCT c.name
FROM capped c
WHERE NOT EXISTS (
    SELECT 1 FROM materials m WHERE lower(m.name) = lower(c.name)
);

INSERT INTO artwork_materials (artwork_id, material_id)
SELECT DISTINCT c.artwork_id, m.id
FROM (
    SELECT artwork_id, name, ord,
           row_number() OVER (PARTITION BY artwork_id ORDER BY ord) AS rn
    FROM (
        SELECT
            a.id AS artwork_id,
            initcap(trim(both FROM t.token)) AS name,
            t.ord
        FROM artworks a
        CROSS JOIN LATERAL unnest(
            regexp_split_to_array(
                regexp_replace(coalesce(a.medium, ''), '[/&+|]+', ',', 'g'),
                '\s*,\s*'
            )
        ) WITH ORDINALITY AS t(token, ord)
        WHERE trim(both FROM t.token) <> ''
    ) raw
    WHERE name <> ''
) c
JOIN materials m ON lower(m.name) = lower(c.name)
WHERE c.rn <= 3
ON CONFLICT DO NOTHING;

-- Fallback: artworks with no material tokens get Unspecified so medium NOT NULL drop stays valid.
INSERT INTO materials (name)
SELECT 'Unspecified'
WHERE NOT EXISTS (SELECT 1 FROM materials m WHERE lower(m.name) = 'unspecified');

INSERT INTO artwork_materials (artwork_id, material_id)
SELECT a.id, m.id
FROM artworks a
CROSS JOIN materials m
WHERE lower(m.name) = 'unspecified'
  AND NOT EXISTS (
      SELECT 1 FROM artwork_materials am WHERE am.artwork_id = a.id
  )
ON CONFLICT DO NOTHING;

-- Styles from artworks.style
WITH raw AS (
    SELECT
        a.id AS artwork_id,
        initcap(trim(both FROM t.token)) AS name,
        t.ord
    FROM artworks a
    CROSS JOIN LATERAL unnest(
        regexp_split_to_array(
            regexp_replace(coalesce(a.style, ''), '[/&+|]+', ',', 'g'),
            '\s*,\s*'
        )
    ) WITH ORDINALITY AS t(token, ord)
    WHERE a.style IS NOT NULL
      AND trim(both FROM a.style) <> ''
      AND trim(both FROM t.token) <> ''
),
ranked AS (
    SELECT artwork_id, name, ord,
           row_number() OVER (PARTITION BY artwork_id ORDER BY ord) AS rn
    FROM raw
    WHERE name <> ''
)
INSERT INTO styles (name)
SELECT DISTINCT r.name
FROM ranked r
WHERE r.rn <= 3
  AND NOT EXISTS (
      SELECT 1 FROM styles s WHERE lower(s.name) = lower(r.name)
  );

INSERT INTO artwork_styles (artwork_id, style_id)
SELECT DISTINCT c.artwork_id, s.id
FROM (
    SELECT artwork_id, name, ord,
           row_number() OVER (PARTITION BY artwork_id ORDER BY ord) AS rn
    FROM (
        SELECT
            a.id AS artwork_id,
            initcap(trim(both FROM t.token)) AS name,
            t.ord
        FROM artworks a
        CROSS JOIN LATERAL unnest(
            regexp_split_to_array(
                regexp_replace(coalesce(a.style, ''), '[/&+|]+', ',', 'g'),
                '\s*,\s*'
            )
        ) WITH ORDINALITY AS t(token, ord)
        WHERE a.style IS NOT NULL
          AND trim(both FROM a.style) <> ''
          AND trim(both FROM t.token) <> ''
    ) raw
    WHERE name <> ''
) c
JOIN styles s ON lower(s.name) = lower(c.name)
WHERE c.rn <= 3
ON CONFLICT DO NOTHING;
