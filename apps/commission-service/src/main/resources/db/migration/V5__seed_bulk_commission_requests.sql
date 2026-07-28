-- V5: Expand commission request seed data for demo and admin testing.
-- Mix of statuses so dashboard filters and inboxes feel populated.
-- Includes admin_reply samples. Later payment migrations reuse those amounts for offer_amount.

INSERT INTO commission_requests (
    first_name,
    last_name,
    email,
    phone,
    city,
    piece_type,
    dimensions,
    height,
    width,
    length,
    color_preferences,
    style_preferences,
    timeline,
    start_date,
    end_date,
    budget_range,
    description,
    additional_notes,
    status,
    admin_reply,
    date_created
)
VALUES
(
    'Elena', 'Nguyen', 'elena.nguyen@example.com', '403-555-2101', 'Calgary',
    'Wall Art', '36in x 24in', 24.0, 36.0, NULL,
    'Warm walnut, soft amber epoxy', 'Organic, not overly geometric',
    '4–6 weeks', '2026-04-01', '2026-05-15', '$1500 - $2200',
    'Entry hallway panel with loosely spaced tree cookies and a gentle cascade.',
    'Prefer matte oil finish. Pickup preferred.',
    'New', NULL, '2026-03-02 09:14:00'
),
(
    'James', 'Okafor', 'james.okafor@example.com', '587-555-2102', 'Edmonton',
    'Coffee Table', '42in x 22in', 18.0, 22.0, 42.0,
    'Clear resin, natural oak', 'Minimalist with clean corners',
    '6–8 weeks', '2026-04-10', '2026-06-01', '$1200 - $1800',
    'Rectangular coffee table with a narrow clear epoxy ribbon along one edge.',
    'Needs felt pads for hardwood floors.',
    'New', NULL, '2026-03-04 11:22:00'
),
(
    'Priya', 'Shah', 'priya.shah@example.com', '403-555-2103', 'Airdrie',
    'Dining Table', '72in x 38in', 30.0, 38.0, 72.0,
    'Deep emerald river', 'Modern rustic, satin sheen',
    '10–12 weeks', '2026-05-01', '2026-07-20', '$4500 - $6000',
    'Live-edge walnut dining table with an emerald epoxy river for six seats.',
    'Delivery to Airdrie. Children in home — durable finish preferred.',
    'In review', 'Thanks — reviewing grain options and river width this week.',
    '2026-02-18 14:05:00'
),
(
    'Noah', 'Campbell', 'noah.campbell@example.com', '780-555-2104', 'Red Deer',
    'Side Table', '20in diameter', 22.0, 20.0, 20.0,
    'Honey maple, light epoxy', 'Round top, compact footprint',
    '3–4 weeks', '2026-03-15', '2026-04-10', '$800 - $1100',
    'Round side table with a radial cookie mosaic top.',
    NULL,
    'Accepted', 'Scheduled build start for mid-March. Will send progress photos.',
    '2026-02-10 10:40:00'
),
(
    'Amelia', 'Brooks', 'amelia.brooks@example.com', '403-555-2105', 'Canmore',
    'Wall Art', '48in x 18in', 18.0, 48.0, NULL,
    'Cool ash, charcoal fill', 'Long horizontal for above sofa',
    'Flexible', '2026-04-01', '2026-06-30', '$2000 - $2800',
    'Wide landscape panel for a mountain view living room.',
    'Cabin has high humidity swings — finish advice welcome.',
    'New', NULL, '2026-03-06 16:18:00'
),
(
    'Liam', 'Patel', 'liam.patel@example.com', '403-555-2106', 'Calgary',
    'Console Table', '54in x 14in', 32.0, 14.0, 54.0,
    'Black epoxy, mixed hardwood', 'Industrial legs if possible',
    '8 weeks', '2026-04-20', '2026-06-15', '$2800 - $3600',
    'Hall console with mosaic river and storage-friendly open base.',
    'Steel base ok if powder-coated black.',
    'In review', NULL, '2026-02-22 09:55:00'
),
(
    'Sofia', 'Martinez', 'sofia.martinez@example.com', '587-555-2107', 'Lethbridge',
    'Wall Art', '24in x 24in', 24.0, 24.0, NULL,
    'Cherry and walnut', 'Square study, balanced center',
    '4 weeks', '2026-03-20', '2026-04-20', '$1000 - $1400',
    'Square wall piece for a home office focal wall.',
    NULL,
    'Accepted', 'Wood selected. Expect finish week of April 6.',
    '2026-02-05 13:33:00'
),
(
    'Ethan', 'Walsh', 'ethan.walsh@example.com', '403-555-2108', 'Okotoks',
    'Conference Table', '96in x 42in', 30.0, 42.0, 96.0,
    'Clear epoxy, oak', 'Clean commercial aesthetic',
    '12–14 weeks', '2026-06-01', '2026-09-01', '$7000 - $9000',
    'Large conference table for a law office boardroom.',
    'Needs cable management cutouts and commercial delivery window.',
    'New', NULL, '2026-03-08 08:47:00'
),
(
    'Grace', 'Kim', 'grace.kim@example.com', '825-555-2109', 'Calgary',
    'Wall Art', '30in x 40in', 40.0, 30.0, NULL,
    'Warm birch, teal accents', 'Vertical stairwell piece',
    '6 weeks', '2026-04-05', '2026-05-20', '$1800 - $2400',
    'Tall vertical panel for a two-story stair landing.',
    'Measuring for hanging hardware together preferred.',
    'Expired', 'Timeline lapsed — reopen anytime if still interested.',
    '2025-12-01 10:00:00'
),
(
    'Owen', 'Fraser', 'owen.fraser@example.com', '403-555-2110', 'Banff',
    'River Table', '66in x 34in', 30.0, 34.0, 66.0,
    'Turquoise river, walnut', 'Lodge-modern',
    '10 weeks', '2026-05-10', '2026-07-25', '$4000 - $5200',
    'Dining river table for a rental chalet dining nook.',
    'Must withstand heavy guest use; durable topcoat required.',
    'In review', 'Confirming turquoise pigment samples this week.',
    '2026-02-28 15:12:00'
),
(
    'Hannah', 'Price', 'hannah.price@example.com', '780-555-2111', 'Grande Prairie',
    'Wall Art', '20in x 28in', 28.0, 20.0, NULL,
    'Natural mixed tones', 'Quiet, not high contrast',
    'Flexible', '2026-03-01', '2026-07-01', '$900 - $1300',
    'Bedroom panel with calm spacing and soft finishes.',
    'Shipping to Grande Prairie ok if crated.',
    'New', NULL, '2026-03-09 12:01:00'
),
(
    'Mateo', 'Silva', 'mateo.silva@example.com', '403-555-2112', 'Calgary',
    'Desk', '48in x 24in', 30.0, 24.0, 48.0,
    'Walnut, subtle resin fill', 'Modern desk for WFH',
    '5–7 weeks', '2026-04-01', '2026-05-25', '$2200 - $3000',
    'Writing desk with flush mosaic inserts near the right edge.',
    'Power grommet preferred on left side.',
    'Accepted', 'Build slot reserved for April. Grommet placement noted.',
    '2026-02-12 09:28:00'
),
(
    'Chloe', 'Bennett', 'chloe.bennett@example.com', '587-555-2113', 'Cochrane',
    'Wall Art', '42in x 20in', 20.0, 42.0, NULL,
    'Pale ash, warm walnut', 'Above fireplace mantel',
    '6 weeks', '2026-04-15', '2026-06-01', '$1900 - $2500',
    'Mantel-width panel with horizontal flow.',
    'Clearance above gas fireplace — need heat-safe finish notes.',
    'New', NULL, '2026-03-10 17:44:00'
),
(
    'Ryan', 'Desjardins', 'ryan.desjardins@example.com', '403-555-2114', 'Medicine Hat',
    'Coffee Table', '36in x 36in', 17.0, 36.0, 36.0,
    'Smoky epoxy, oak', 'Square top, soft corners',
    '4–5 weeks', '2026-03-25', '2026-05-01', '$1100 - $1600',
    'Square coffee table with a soft smoky epoxy field.',
    NULL,
    'In review', NULL, '2026-03-01 11:09:00'
),
(
    'Isla', 'Murray', 'isla.murray@example.com', '825-555-2115', 'Calgary',
    'Installation', 'varies', NULL, 96.0, 12.0,
    'Mixed hardwood cookies', 'Stair riser mosaic accents',
    '12 weeks', '2026-05-01', '2026-08-01', '$5000 - $7500',
    'Custom stair riser accents with flush-mounted cookie mosaics.',
    'Site visit required before quote final.',
    'New', NULL, '2026-03-11 08:20:00'
),
(
    'Daniel', 'Cho', 'daniel.cho@example.com', '403-555-2116', 'Calgary',
    'Wall Art', '18in x 18in', 18.0, 18.0, NULL,
    'High contrast oak / maple', 'Gift for parents'' anniversary',
    '3 weeks', '2026-03-18', '2026-04-08', '$700 - $1000',
    'Small square study with strong contrast as an anniversary gift.',
    'Need gift-ready packaging.',
    'Accepted', 'On track for early April completion.',
    '2026-02-20 16:50:00'
),
(
    'Maya', 'Ibrahim', 'maya.ibrahim@example.com', '587-555-2117', 'Edmonton',
    'Dining Table', '80in x 40in', 30.0, 40.0, 80.0,
    'Clear river, black walnut', 'Family gatherings, eight seats',
    '10–12 weeks', '2026-05-15', '2026-08-15', '$5500 - $7000',
    'Dining table with clear epoxy river and strong black walnut grain.',
    'Kids and pets — durable varnish required.',
    'In review', 'Sending 3 finish sample boards by courier.',
    '2026-02-25 10:17:00'
),
(
    'Jack', 'Sullivan', 'jack.sullivan@example.com', '403-555-2118', 'High River',
    'Side Table', '18in diameter', 24.0, 18.0, 18.0,
    'Cherry tones', 'Tall drink table',
    'Flexible', '2026-04-01', '2026-06-01', '$600 - $900',
    'Narrow side table for a reading chair.',
    NULL,
    'Expired', 'Did not hear back after mid-January quote.',
    '2025-11-20 09:00:00'
),
(
    'Ava', 'Nguyen', 'ava.nguyen@example.com', '780-555-2119', 'Fort McMurray',
    'Wall Art', '32in x 24in', 24.0, 32.0, NULL,
    'Forest greens, natural wood', 'Cabin living room',
    '8 weeks', '2026-04-20', '2026-06-20', '$1600 - $2100',
    'Living room panel with quiet green epoxy accents.',
    'Freight shipping needed.',
    'New', NULL, '2026-03-11 13:55:00'
),
(
    'Benjamin', 'Hart', 'benjamin.hart@example.com', '403-555-2120', 'Calgary',
    'Console Table', '60in x 16in', 34.0, 16.0, 60.0,
    'Dark walnut, bronze metal', 'Entry statement piece',
    '7–9 weeks', '2026-04-10', '2026-06-10', '$3200 - $4000',
    'Entry console with dense mosaic field and bronze hardware accents.',
    'Prefer local delivery and install advice for drywall anchors.',
    'Accepted', 'Metal base sourcing underway.',
    '2026-02-08 12:40:00'
),
(
    'Zoe', 'Lambert', 'zoe.lambert@example.com', '587-555-2121', 'Sherwood Park',
    'Wall Art', '26in x 36in', 36.0, 26.0, NULL,
    'Pale birch, soft taupe fill', 'Nursery, gentle contrast',
    '5 weeks', '2026-03-28', '2026-05-05', '$1400 - $1900',
    'Nursery wall panel with soft contrast and sealed edges.',
    'Low-VOC finish preferred.',
    'In review', NULL, '2026-03-03 09:05:00'
),
(
    'Henry', 'Vo', 'henry.vo@example.com', '403-555-2122', 'Calgary',
    'Coffee Table', '44in x 24in', 18.0, 24.0, 44.0,
    'Amber epoxy, maple', 'Soft modern',
    '6 weeks', '2026-04-12', '2026-05-30', '$1300 - $1700',
    'Rectangular coffee table with amber epoxy pools in natural voids.',
    NULL,
    'New', NULL, '2026-03-12 10:33:00'
),
(
    'Nora', 'Singh', 'nora.singh@example.com', '825-555-2123', 'Calgary',
    'Wall Art', '22in x 22in', 22.0, 22.0, NULL,
    'High-saturation cherry', 'Bright kitchen nook',
    '4 weeks', '2026-04-01', '2026-04-30', '$950 - $1250',
    'Kitchen nook square with warm cherry cookies.',
    'Easy-clean finish for cooking area.',
    'Accepted', 'Finish schedule locked for late April.',
    '2026-02-15 15:22:00'
),
(
    'Leo', 'Park', 'leo.park@example.com', '403-555-2124', 'Strathmore',
    'Dining Table', '60in x 36in', 30.0, 36.0, 60.0,
    'Smoked oak, clear resin', 'Everyday family use',
    '9 weeks', '2026-05-01', '2026-07-10', '$3800 - $4800',
    'Family dining table with smoked oak and clear fill in cracks.',
    'Roundish corners for kids.',
    'New', NULL, '2026-03-12 14:48:00'
),
(
    'Stella', 'Grant', 'stella.grant@example.com', '587-555-2125', 'Edmonton',
    'Wall Art', '40in x 16in', 16.0, 40.0, NULL,
    'Cool gray epoxy', 'Above media console',
    'Flexible', '2026-04-01', '2026-08-01', '$1700 - $2300',
    'Long low panel for media wall.',
    NULL,
    'Expired', 'Client postponed renovation indefinitely.',
    '2025-10-15 11:30:00'
),
(
    'Miles', 'Cooper', 'miles.cooper@example.com', '403-555-2126', 'Calgary',
    'River Table', '70in x 36in', 30.0, 36.0, 70.0,
    'Midnight blue river', 'Statement dining',
    '11 weeks', '2026-05-20', '2026-08-10', '$4800 - $6200',
    'Walnut dining river table with midnight blue epoxy.',
    'Would like progress photos at pour and sanding stages.',
    'In review', 'Blue pigment trials booked for next Tuesday.',
    '2026-02-27 16:05:00'
),
(
    'Ivy', 'Nakamura', 'ivy.nakamura@example.com', '780-555-2127', 'St. Albert',
    'Wall Art', '28in x 28in', 28.0, 28.0, NULL,
    'Natural mixed hardwood', 'Meditation room',
    '5–6 weeks', '2026-04-05', '2026-05-20', '$1500 - $2000',
    'Calm square for a meditation room with soft lighting.',
    'Prefer quieter grain, less high-gloss.',
    'New', NULL, '2026-03-13 09:12:00'
),
(
    'Caleb', 'Nguyen', 'caleb.nguyen@example.com', '403-555-2128', 'Calgary',
    'Bench', '48in x 14in', 18.0, 14.0, 48.0,
    'Oak, small mosaic inserts', 'Mudroom seating',
    '6 weeks', '2026-04-15', '2026-06-01', '$1600 - $2100',
    'Mudroom bench with durable top and flush mosaic detail.',
    'Hooks / shoe storage not required.',
    'Accepted', 'Seat slab selected; joinery start next week.',
    '2026-02-16 11:55:00'
),
(
    'Ruby', 'Ellis', 'ruby.ellis@example.com', '587-555-2129', 'Spruce Grove',
    'Wall Art', '34in x 20in', 20.0, 34.0, NULL,
    'Warm maple, soft walnut', 'Guest suite art',
    '4 weeks', '2026-03-22', '2026-04-22', '$1200 - $1600',
    'Guest suite panel with welcoming warm tones.',
    NULL,
    'New', NULL, '2026-03-13 15:30:00'
),
(
    'Theo', 'Nguyen', 'theo.nguyen@example.com', '403-555-2130', 'Calgary',
    'Conference Table', '108in x 44in', 30.0, 44.0, 108.0,
    'Clear resin, white oak', 'Sleek office HQ table',
    '14–16 weeks', '2026-06-15', '2026-10-15', '$9000 - $12000',
    'Headquarters conference table seating twelve with discreet AV passthroughs.',
    'Site measure with facilities team required.',
    'In review', 'Facilities walkthrough proposed for March 20.',
    '2026-03-01 08:40:00'
);
