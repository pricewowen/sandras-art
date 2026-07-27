-- V10: Backfill province on seeded and legacy rows.
-- Form always required province. Before V9 it was mashed into city or omitted from seeds.

UPDATE commission_requests
SET province = 'Alberta'
WHERE (province IS NULL OR BTRIM(province) = '')
  AND city IN (
    'Calgary',
    'Edmonton',
    'Banff',
    'Airdrie',
    'Red Deer',
    'Canmore',
    'Lethbridge',
    'Medicine Hat',
    'Grande Prairie',
    'Fort McMurray',
    'St. Albert',
    'Sherwood Park',
    'Okotoks',
    'Cochrane',
    'Spruce Grove',
    'High River',
    'Strathmore'
  );
