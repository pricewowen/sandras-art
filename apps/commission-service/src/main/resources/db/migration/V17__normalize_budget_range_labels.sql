-- V17: Normalize seeded budget_range labels to match the commission form slider.
-- en-CA currency style: $1,500 - $2,200.

-- Parse low and high dollar amounts and reformat with thousands separators
UPDATE commission_requests
SET budget_range =
    '$' || to_char(
        NULLIF(regexp_replace(split_part(budget_range, ' - ', 1), '[^0-9]', '', 'g'), '')::numeric,
        'FM999,999,999'
    )
    || ' - $' ||
    to_char(
        NULLIF(regexp_replace(split_part(budget_range, ' - ', 2), '[^0-9]', '', 'g'), '')::numeric,
        'FM999,999,999'
    )
WHERE budget_range IS NOT NULL
  AND budget_range ~ '\$[0-9]';
