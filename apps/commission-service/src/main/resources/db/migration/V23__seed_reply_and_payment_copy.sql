-- V23: Short accept/decline seed replies plus payment fields for In Progress seeds.
-- Further correspondence is over email from hello@sandraarmstrong.com (not noreply).

-- Demo customer Ava: hallway panel (was Accepted, then In Progress via V21).
UPDATE commission_requests
SET
    admin_reply = 'Happy to take this on for $2,450 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.',
    offer_amount = 2450.00,
    offer_sent_at = date_updated - INTERVAL '5 days',
    paid_at = date_updated - INTERVAL '3 days',
    date_updated = date_updated
WHERE lower(email) = lower('ava.reed@example.com')
  AND piece_type = 'Wall Art'
  AND status = 'In Progress';

-- Demo customer Ava: dining table (In Progress).
UPDATE commission_requests
SET
    admin_reply = 'I can take this on for $5,200 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.',
    offer_amount = 5200.00,
    offer_sent_at = date_updated - INTERVAL '10 days',
    paid_at = date_updated - INTERVAL '7 days',
    date_updated = date_updated
WHERE lower(email) = lower('ava.reed@example.com')
  AND piece_type = 'Table'
  AND status = 'In Progress';

-- Bulk seeds: rewrite long studio-thread replies to short accept / decline copy.
UPDATE commission_requests SET admin_reply =
    'Happy to take this on for $2,800 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.'
WHERE admin_reply = 'Thanks — reviewing grain options and river width this week.';

UPDATE commission_requests SET admin_reply =
    'Happy to take this on for $3,200 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.'
WHERE admin_reply = 'Scheduled build start for mid-March. Will send progress photos.';

UPDATE commission_requests SET admin_reply =
    'Happy to take this on for $4,100 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.'
WHERE admin_reply = 'Wood selected. Expect finish week of April 6.';

UPDATE commission_requests SET admin_reply =
    'I can''t take this on right now. Feel free to submit a new request later.'
WHERE admin_reply = 'Timeline lapsed — reopen anytime if still interested.';

UPDATE commission_requests SET admin_reply =
    'Happy to take this on for $2,650 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.'
WHERE admin_reply = 'Confirming turquoise pigment samples this week.';

UPDATE commission_requests SET admin_reply =
    'Happy to take this on for $3,750 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.'
WHERE admin_reply = 'Build slot reserved for April. Grommet placement noted.';

UPDATE commission_requests SET admin_reply =
    'Happy to take this on for $2,950 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.'
WHERE admin_reply = 'On track for early April completion.';

UPDATE commission_requests SET admin_reply =
    'Happy to take this on for $2,400 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.'
WHERE admin_reply = 'Sending 3 finish sample boards by courier.';

UPDATE commission_requests SET admin_reply =
    'I can''t take this on right now. Feel free to submit a new request later.'
WHERE admin_reply = 'Did not hear back after mid-January quote.';

UPDATE commission_requests SET admin_reply =
    'Happy to take this on for $5,500 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.'
WHERE admin_reply = 'Metal base sourcing underway.';

UPDATE commission_requests SET admin_reply =
    'Happy to take this on for $3,900 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.'
WHERE admin_reply = 'Finish schedule locked for late April.';

UPDATE commission_requests SET admin_reply =
    'I can''t take this on right now. Feel free to submit a new request later.'
WHERE admin_reply = 'Client postponed renovation indefinitely.';

UPDATE commission_requests SET admin_reply =
    'Happy to take this on for $2,200 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.'
WHERE admin_reply = 'Blue pigment trials booked for next Tuesday.';

UPDATE commission_requests SET admin_reply =
    'Happy to take this on for $4,600 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.'
WHERE admin_reply = 'Seat slab selected; joinery start next week.';

UPDATE commission_requests SET admin_reply =
    'Happy to take this on for $6,800 CAD. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.'
WHERE admin_reply = 'Facilities walkthrough proposed for March 20.';

-- In Progress seeds with an accept reply: mark offered and paid so Payment shows Paid.
UPDATE commission_requests
SET
    offer_amount = COALESCE(
        offer_amount,
        CASE
            WHEN admin_reply LIKE '%$2,200%' THEN 2200.00
            WHEN admin_reply LIKE '%$2,400%' THEN 2400.00
            WHEN admin_reply LIKE '%$2,450%' THEN 2450.00
            WHEN admin_reply LIKE '%$2,650%' THEN 2650.00
            WHEN admin_reply LIKE '%$2,800%' THEN 2800.00
            WHEN admin_reply LIKE '%$2,950%' THEN 2950.00
            WHEN admin_reply LIKE '%$3,200%' THEN 3200.00
            WHEN admin_reply LIKE '%$3,750%' THEN 3750.00
            WHEN admin_reply LIKE '%$3,900%' THEN 3900.00
            WHEN admin_reply LIKE '%$4,100%' THEN 4100.00
            WHEN admin_reply LIKE '%$4,600%' THEN 4600.00
            WHEN admin_reply LIKE '%$5,200%' THEN 5200.00
            WHEN admin_reply LIKE '%$5,500%' THEN 5500.00
            WHEN admin_reply LIKE '%$6,800%' THEN 6800.00
            ELSE 3000.00
        END
    ),
    offer_sent_at = COALESCE(offer_sent_at, date_updated - INTERVAL '8 days'),
    paid_at = COALESCE(paid_at, date_updated - INTERVAL '5 days')
WHERE status = 'In Progress'
  AND admin_reply IS NOT NULL
  AND admin_reply <> ''
  AND admin_reply NOT ILIKE '%can''t take this on%';
