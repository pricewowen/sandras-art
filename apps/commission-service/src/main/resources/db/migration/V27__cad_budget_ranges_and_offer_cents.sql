-- V27: CAD budget labels (CA$) and .99-style offer amounts for seeded data.
-- Idempotent. Rewrites parseable budget ranges. Only lowers whole-dollar offers.

-- Rewrite budget_range to "CA$800 - CA$1,200" from any $ or CA$ seed form.
UPDATE commission_requests
SET budget_range =
    'CA$' || to_char(
        NULLIF(regexp_replace(split_part(budget_range, ' - ', 1), '[^0-9]', '', 'g'), '')::numeric,
        'FM999,999,999'
    )
    || ' - CA$' ||
    to_char(
        NULLIF(regexp_replace(split_part(budget_range, ' - ', 2), '[^0-9]', '', 'g'), '')::numeric,
        'FM999,999,999'
    )
WHERE budget_range IS NOT NULL
  AND budget_range LIKE '% - %'
  AND regexp_replace(split_part(budget_range, ' - ', 1), '[^0-9]', '', 'g') ~ '^[0-9]+$'
  AND regexp_replace(split_part(budget_range, ' - ', 2), '[^0-9]', '', 'g') ~ '^[0-9]+$';

-- Whole-dollar offers become .99 (example 2450.00 becomes 2449.99). Skip already-fractional rows.
UPDATE commission_requests
SET offer_amount = offer_amount - 0.01
WHERE offer_amount IS NOT NULL
  AND offer_amount >= 0.01
  AND offer_amount = trunc(offer_amount);

-- Seed reply copy: bare $ becomes CA$. Drop redundant " CAD" after amounts.
-- Temp __CAD__ marker avoids double-prefixing amounts that already say CA$.
UPDATE commission_requests
SET admin_reply = replace(replace(admin_reply, 'CA$', '__CAD__'), '$', 'CA$')
WHERE admin_reply IS NOT NULL
  AND position('$' in admin_reply) > 0;

UPDATE commission_requests
SET admin_reply = replace(admin_reply, '__CAD__', 'CA$')
WHERE admin_reply LIKE '%__CAD__%';

UPDATE commission_requests
SET admin_reply = regexp_replace(admin_reply, '(CA\$[0-9,]+\.?[0-9]*) CAD', '\1', 'g')
WHERE admin_reply IS NOT NULL
  AND admin_reply LIKE '% CAD%';

-- Align known seeded whole-dollar reply amounts to the .99 offer values.
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$2,200', 'CA$2,199.99') WHERE admin_reply LIKE '%CA$2,200%' AND admin_reply NOT LIKE '%CA$2,199.99%';
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$2,400', 'CA$2,399.99') WHERE admin_reply LIKE '%CA$2,400%' AND admin_reply NOT LIKE '%CA$2,399.99%';
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$2,450', 'CA$2,449.99') WHERE admin_reply LIKE '%CA$2,450%' AND admin_reply NOT LIKE '%CA$2,449.99%';
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$2,650', 'CA$2,649.99') WHERE admin_reply LIKE '%CA$2,650%' AND admin_reply NOT LIKE '%CA$2,649.99%';
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$2,800', 'CA$2,799.99') WHERE admin_reply LIKE '%CA$2,800%' AND admin_reply NOT LIKE '%CA$2,799.99%';
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$2,950', 'CA$2,949.99') WHERE admin_reply LIKE '%CA$2,950%' AND admin_reply NOT LIKE '%CA$2,949.99%';
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$3,200', 'CA$3,199.99') WHERE admin_reply LIKE '%CA$3,200%' AND admin_reply NOT LIKE '%CA$3,199.99%';
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$3,750', 'CA$3,749.99') WHERE admin_reply LIKE '%CA$3,750%' AND admin_reply NOT LIKE '%CA$3,749.99%';
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$3,900', 'CA$3,899.99') WHERE admin_reply LIKE '%CA$3,900%' AND admin_reply NOT LIKE '%CA$3,899.99%';
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$4,100', 'CA$4,099.99') WHERE admin_reply LIKE '%CA$4,100%' AND admin_reply NOT LIKE '%CA$4,099.99%';
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$4,600', 'CA$4,599.99') WHERE admin_reply LIKE '%CA$4,600%' AND admin_reply NOT LIKE '%CA$4,599.99%';
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$5,200', 'CA$5,199.99') WHERE admin_reply LIKE '%CA$5,200%' AND admin_reply NOT LIKE '%CA$5,199.99%';
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$5,500', 'CA$5,499.99') WHERE admin_reply LIKE '%CA$5,500%' AND admin_reply NOT LIKE '%CA$5,499.99%';
UPDATE commission_requests SET admin_reply = replace(admin_reply, 'CA$6,800', 'CA$6,799.99') WHERE admin_reply LIKE '%CA$6,800%' AND admin_reply NOT LIKE '%CA$6,799.99%';
