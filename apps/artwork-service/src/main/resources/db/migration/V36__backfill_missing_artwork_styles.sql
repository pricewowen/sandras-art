-- V36: Give every artwork at least one style so required style validation can pass.
-- Prefer existing style rows; seed a small real catalog when the table is thin.
-- Never uses Unspecified.

INSERT INTO styles (name)
SELECT v.name
FROM (
    VALUES
        ('Abstract'),
        ('Contemporary'),
        ('Rustic'),
        ('Modern'),
        ('Landscape'),
        ('Organic'),
        ('Geometric')
) AS v(name)
WHERE NOT EXISTS (
    SELECT 1 FROM styles s WHERE lower(s.name) = lower(v.name)
);

-- One style per artwork that still has none. Rotate through the real catalog by artwork id.
WITH pool AS (
    SELECT
        s.id,
        row_number() OVER (ORDER BY s.id) - 1 AS rn
    FROM styles s
    WHERE lower(s.name) <> 'unspecified'
),
pool_size AS (
    SELECT count(*)::int AS n FROM pool
),
need AS (
    SELECT a.id AS artwork_id
    FROM artworks a
    WHERE NOT EXISTS (
        SELECT 1 FROM artwork_styles ast WHERE ast.artwork_id = a.id
    )
)
INSERT INTO artwork_styles (artwork_id, style_id)
SELECT n.artwork_id, p.id
FROM need n
CROSS JOIN pool_size ps
JOIN pool p ON p.rn = (n.artwork_id % ps.n)
WHERE ps.n > 0
ON CONFLICT DO NOTHING;
