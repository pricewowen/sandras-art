# Copy best practices

Industry-standard rules for Sandra Armstrong site copy (UX writing, brand voice, length, SEO). Apply these when writing or reviewing strings in [`copy-inventory.csv`](copy-inventory.csv).

Sources informing this guide include Nielsen Norman Group (UX copy sizes / microcopy), common SEO title and meta practices (about 50 to 60 character titles, 150 to 160 character descriptions), and UX writing norms for CTAs, errors, and tone.

## Hard rules (non-negotiable)

These apply to **all user-facing copy**: UI, emails, API messages shown to users, SEO titles and descriptions, placeholders, errors, and empty states.

1. **No em dashes.** Do not use `—` (U+2014) or `--` as a stand-in for an em dash.
2. **No semicolons.** Do not use `;` to join clauses in prose.
3. **Parallel length for similar sections.** Any labelled sibling set (same component type, same band role, same card pattern, or same CTA row) must use **very similar copy length**: same number of sentences or paragraphs, and roughly the same word count per block (±20%). A paragraph next to a half-sentence is a hard fail. Fix by shortening the long sibling or expanding the short one before shipping.

Use periods, commas, or a short new sentence instead.

| Avoid | Prefer |
|-------|--------|
| `Confirm with your password — we'll email a link.` | `Confirm with your password. We'll email a link.` |
| `We'll email a link; check spam if needed.` | `We'll email a link. Check spam if needed.` |
| `Shop originals — or request a commission` | `Shop originals or request a commission` |
| One FeatureRow with two paragraphs, sibling with one short line | Every FeatureRow in the set uses two short paragraphs of similar length |

Code comments, this documentation folder, and internal notes may use dashes. Product copy may not.

## Goals

Every string should do one primary job:

1. **Inform:** what is this page or field
2. **Influence:** why continue (trust, clarity, next step)
3. **Interact:** what to do next (button, link, fix)

Prefer one job per string. Do not stack marketing, instructions, and policy in the same lede.

## Length

Length targets below are project rules informed by industry research (sources at the end of this section). Prefer the **Target** band. **Cap** is a hard ceiling for shipping. When Hard rule 3 (parallel length) applies, match siblings first even if that means landing near the short end of the Target band.

### Three UX copy sizes (Nielsen Norman Group)

Use the right size for the job. Do not pad microcopy into short-form, or squash long-form into a lede.

| Size | Definition (NN/g) | Use on this site |
|------|-------------------|------------------|
| **Microcopy** | Fewer than **3 sentences** | Buttons, nav, labels, hints, errors, tooltips, page titles, meta descriptions, most homepage chrome |
| **Short-form** | **2–3 paragraphs**, one main idea | Home FeatureRows, invite bands, product blurb above the fold, About story blocks per section |
| **Long-form** | **3+ paragraphs** as one continuous unit | Privacy/terms bodies, dense help, rare deep About narrative only when chunked with headings |

Most of this site should be microcopy and short-form. Homepages are predominantly microcopy plus short-form section bodies (NN/g).

### Scannability baseline (web writing)

Applies to every page body:

| Unit | Target | Cap | Why |
|------|--------|-----|-----|
| Sentence | ≤20 words | 25 words | Easier scanning; common web-writing guidance (~20–25 words) |
| Paragraph | 1 idea, 1–3 sentences | 3 sentences / ~70 words | NN/g-style chunking; universities summarizing NN/g often use ≤3 sentences |
| Section body (story) | 2 short paragraphs | 3 short paragraphs | Short-form band; siblings must match (Hard rule 3) |
| Page prose overall vs print | Aim ~50% of a print draft | — | Classic NN/g: users scan; write half as much as print |

Front-load meaning: first sentence of a block carries the takeaway.

### Comprehensive length targets by element

#### Navigation, actions, and labels

| Element | Target | Cap | Notes |
|---------|--------|-----|-------|
| Primary / secondary **CTA button** | **2–5 words** | 6 words / ~24 characters | Conversion and content-design guides converge on 2–5 words; Intuit: 2 optimal, 3 OK, 24-char button max for wrap |
| Text link in prose | 2–5 words | 8 words | Descriptive, not `Click here` |
| **Nav** item | 1–3 words | 4 words | Scan in header |
| Footer link | 1–4 words | 5 words | Match nav vocabulary |
| Hover / image overlay label | 2–4 words | 5 words | Same band as CTA siblings |
| Form **field label** | 1–3 words | 5 words | Visible label always (not placeholder-only; NN/g) |
| Checkbox / radio label | ≤8 words | 12 words | Still scannable |
| Step title (wizard) | 2–5 words | 6 words | Parallel across steps |

#### Page and section chrome

| Element | Target | Cap | Notes |
|---------|--------|-----|-------|
| **H1** (on-page) | 3–8 words | ~12 words / ~60 characters | Clear topic; need not equal meta title |
| **H2** section title | 2–6 words | 10 words | Keyword-fronted when useful |
| **Subheading** / eyebrow | 1–4 words | 5 words | Category label only |
| **Hero headline** | **5–7 words** | 10 words | Common hero UX practice; clarity over cleverness |
| **Hero subtitle / support** | **≤20 words** (1 short sentence) or 2 very short sentences ≤30 words total | 35 words | UX Planet and similar: ~20 words max for hero description |
| Hero CTA group | 1 primary + optional 1 secondary | 2 CTAs | Both in 2–5 word band; parallel length |
| **Page / card lede** | 1 short sentence (~12–22 words) | **2 short sentences** (~40 words) | Microcopy; do not explain full backend process |
| FeatureRow / story **section body** | **2 paragraphs**, ~15–25 words each (~30–50 words total) | 3 paragraphs / ~70 words total | Short-form; **siblings within ±20% words** |
| Bottom **invite band** lede | 2 short sentences (~25–40 words) | 45 words | Match About invite ↔ Contact invite |
| Category / collection **card description** | **3–5 words** | 8 words | Same band for every card in the grid |
| Stats / trust strip | Avoid in first viewport | If used: ≤6 words per cell | Prefer not on this brand’s hero |

#### Forms, feedback, and states

| Element | Target | Cap | Notes |
|---------|--------|-----|-------|
| Helper / hint under field | 1 short sentence (~8–18 words) | 2 sentences / ~30 words | Prevent errors; clarity over extreme brevity (NN/g 3 C’s) |
| Placeholder | Example only, short | ~40 characters | Never replace the label |
| **Inline error** | What failed + how to fix (1–2 short sentences) | 2 sentences / ~35 words | Explicit, polite, constructive (NN/g form errors) |
| Form-level error summary | 1 sentence + count or list | Short list of field names | Supplement inline, don’t replace it |
| **Empty state** | What’s missing + one next step | 2 short sentences | |
| **Success state** | Confirm outcome (+ optional next step) | 2 short sentences | |
| Toast / banner | 1 short sentence | 2 sentences | |
| Loading label | Verb + … mirroring the action | 4 words | `Saving…`, `Sending…` |
| Tooltip | ≤1 short sentence | 2 sentences | Not for critical errors |

#### Commerce and browse

| Element | Target | Cap | Notes |
|---------|--------|-----|-------|
| Product **title** | 3–8 words | ~70 characters | Unique, scannable |
| Product **standfirst / blurb** (above fold) | ~15–25 words | 40 words | Topline benefit |
| Product **description** body | **150–300 words** for unique art pieces when detail helps | ~400 words | Ecommerce consensus ~150–300; art may need materials/size; chunk with short paragraphs |
| Collection / category intro | 1–2 short sentences | ~40 words | |
| Price / availability line | Microcopy only | 1 short sentence | |

#### Contact, FAQ, About

| Element | Target | Cap | Notes |
|---------|--------|-----|-------|
| Contact channel note | 1 short sentence | 2 sentences | |
| FAQ **question** | ≤12 words | 15 words | Clear, scannable |
| FAQ **answer** | 1–2 short sentences (~20–40 words) | 3 sentences / ~55 words | Same length band across the list (Hard rule 3) |
| About story section | 2 short paragraphs | 3 short paragraphs | Parallel across About sections |
| Studio visit / process note | 1–2 short sentences | ~40 words | |

#### SEO and social discovery

| Element | Target | Cap | Notes |
|---------|--------|-----|-------|
| **Meta title** | **50–60 characters** (~580–600px desktop) | ~60–65 characters before likely truncation | Pixel-based display; Google may rewrite anyway. Brand at end: `… \| Sandra Armstrong` |
| **Meta description** | **150–160 characters** desktop; aim **120–158** if optimizing for mobile too | ~160 characters | ~920px desktop / shorter on mobile in common tooling |
| Open Graph / social title | Match or shorten meta title | ~60 characters | |
| Open Graph description | Match meta description intent | ~160 characters | |

#### Email (transactional)

| Element | Target | Cap | Notes |
|---------|--------|-----|-------|
| **Subject** | **30–50 characters**, task-only | ~60 characters; front-load meaning in first **30** | Mobile often truncates ~30–40 chars. Clarity beats marketing length. Brand is From name, not subject |
| Preheader / preview | Completes subject, ≤80–100 characters | ~100 characters | |
| Body opening | 1–2 short sentences | 3 sentences | Why they got this |
| Body action line | 1 short sentence + one link/button | — | |
| Close | `Thanks,` / `Sandra` | — | Not a long signature block |

#### Accessibility strings

| Element | Target | Cap | Notes |
|---------|--------|-----|-------|
| **Image alt** (informative) | Concise phrase or 1 short sentence | Prefer **≤125–150 characters**; many tools warn near **100** | W3C: most concise description of purpose; no “image of”. Complex images: short alt + long description elsewhere |
| Decorative image | Empty `alt=""` | — | |
| `aria-label` | Same as a short button/link label | ~40 characters when practical | Don’t duplicate visible text unnecessarily |

### Page-level word budgets (marketing / studio pages)

These are **total visible marketing prose** guidelines (excluding nav, legal full text, and dynamic product data). They keep pages light while leaving room for SEO-relevant About/Contact content.

| Page type | Typical total prose | Notes |
|-----------|---------------------|-------|
| Home | **200–350 words** | Signpost page; micro + short-form sections (content-marketing ranges often cite ~200–300 for home) |
| Contact / conversion | **~100–200 words** + FAQ | Action-first; FAQ can add more if answers stay short and parallel |
| About | **250–450 words** | Story page; chunk into parallel short-form sections |
| Commission landing (outside the form) | **80–150 words** | Lede + short reassurance; form owns the rest |
| Shop index / browse intro | **40–80 words** | Let the grid speak |
| Single artwork page | Blurb + **150–300** description when needed | Specs can be structured fields, not paragraphs |
| Privacy / terms | Long-form OK | Chunk with headings; not bound by marketing budgets |

### Length checklist before shipping

1. Element fits its **Target** band (or justified Cap).
2. Sibling / similarly labelled blocks pass Hard rule 3 (±20% words, same sentence/paragraph count).
3. Hero and first viewport are not overloaded (headline + short support + ≤2 CTAs).
4. Meta title/description stay in display ranges; email subject stays task-only and mobile-safe.
5. No paragraph glued beside a half-sentence in the same section pattern.

### Research sources (length)

Primary references used to set the bands above:

- Nielsen Norman Group — [UX Copy Sizes: Long, Short, and Micro](https://www.nngroup.com/articles/ux-copy-sizes/) (microcopy <3 sentences; short-form 2–3 paragraphs; long-form 3+)
- Nielsen Norman Group — [The 3 C’s of Informational Microcopy](https://www.nngroup.com/articles/3-cs-microcopy/) (clarity before extreme concision; SEO title/description display lengths)
- Nielsen Norman Group — [Concise, SCANNABLE, and Objective](https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/) and related web-writing work (scan, cut length, structure)
- Nielsen Norman Group — [Errors Forms Design Guidelines](https://www.nngroup.com/articles/errors-forms-design-guidelines/) (explicit, constructive inline errors)
- W3C WAI — [Image alt text tips](https://www.w3.org/WAI/tutorials/images/tips/) (concise purpose; long description when needed)
- Hero patterns — e.g. UX Planet hero guidance (~5–7 word headline, ~20 word description)
- CTA length — common conversion / content-design guidance (≈2–5 words; Intuit Content Design ≈2–3 words / ~24 characters on buttons)
- SEO display — common practice ~50–60 character titles (~580–600px), ~150–160 character meta descriptions (pixel truncation, not a Google ranking rule)
- Email subjects — common practice ~30–50 characters, front-load first ~30 for mobile
- Page budgets — practitioner ranges for home (~200–300), about (~250–400), contact (~100), product descriptions (~150–300 words)

Numbers are **working standards for this project**, not immutable laws. When research conflicts, prefer: (1) Hard rules, (2) parallel sibling length, (3) clarity, (4) the Target band above.

## Voice and pronouns

Quick test: if the page is telling Sandra's story, use **I**. If the page is telling the visitor what to do, use **you**. Use **Sandra** only as a name label (nav, button, SEO, legal), not as a third-person narrator next to **I**.

### Brand name

- Full brand: **Sandra Armstrong** (not Sandra's Art).
- Use the full name in SEO titles (usually at the end), email from-name, legal, and copyright.
- First name alone is fine for email close (`Thanks,` / `Sandra`) and short CTAs (`Meet Sandra`, `Contact Sandra`).
- Do not repeat the brand name in every card lede or field hint.
- **Never use the brand as an adjective for account nouns.** Avoid `Sandra Armstrong password`, `Sandra Armstrong email`, `Sandra Armstrong account`, `your Sandra Armstrong sign-in`.
  - Prefer: `Reset your password` (From name already shows the brand).
  - Prefer: `Manage your account settings` not `Manage your Sandra Armstrong account settings`.
  - Brand belongs in From name and a short `Thanks,` / `Sandra` close. Not in subjects.

### Who is speaking

| Surface | Voice | Examples |
|---------|-------|----------|
| Home FeatureRows, About story, Contact timing / FAQ answers from the studio | **I / me / my** | `I usually reply within…`, `I will confirm your visit…` |
| Forms, account, auth, checkout, errors, empty states, admin | **You / your** (or imperative) | `Confirm with your password.`, `Save profile` |
| Buttons / links that name a person | **Sandra** as the label only | `Meet Sandra`, `Contact Sandra` |
| SEO, legal, footer copyright, image alt naming the artist | **Sandra Armstrong** | `About \| Sandra Armstrong` |
| Transactional emails | **You** in the body. Close **Sandra**. From **Sandra Armstrong** | Subject: `Reset your password` |

### Pronoun rules (do / don't)

- **Do** keep one voice inside a section. Story section = all **I**. Form card = all **you**.
- **Do** use `Contact Sandra` / `Meet Sandra` as button labels. That is naming who, not narrating in third person.
- **Don't** write `Sandra will reply…` on a page that already uses `I` elsewhere in the same journey. Prefer `I usually reply…`.
- **Don't** put Sandra into form hints (`Tell Sandra…`, `Helps Sandra suggest…`). Prefer `you` / `me`.
- **Don't** mix `I` and `Sandra` as the subject of nearby sentences in the same block.
- **Don't** use we unless the studio truly acts as a team in that sentence.

## Clarity and structure

- Active voice. Outcome-led buttons: `Save profile`, `Send confirmation`, `Request a commission` (not `Submit` alone when the outcome is unclear).
- Parallel naming for sibling actions: `Change email` / `Change password`, `Edit profile` / `Edit desk profile`.
- Same concept = same word site-wide (commission request vs order vs listing).
- One idea per sentence. Prefer periods over clauses chained with commas.
- No jargon the customer would not use. Admin may use desk terms (`listings`, `fulfillment`) consistently.
- Contractions speech is fine in UI (`We'll`, `can't`) when it stays clear.

### Parallel length (sibling sections)

This is **hard rule 3**. Same pattern = same length. No exceptions for “this topic needs more words.”

**Test before shipping:** put the sibling strings side by side. If one is obviously longer on the page, rewrite until they match.

| Sibling set | Required match |
|-------------|----------------|
| Home FeatureRows (Commissions / About / Shop) | Same paragraph count (two short `<p>` each). Word counts within ~20%. Parallel CTA shape (`Request a commission`, `Meet Sandra`, `Shop originals`) |
| Bottom invite bands (About invite / Contact invite) | Same lede shape: two short sentences, similar total length |
| Category collection cards | Same description band (~3–5 words each) |
| Account / settings cards | Same title pattern + ledes within ~20% word count |
| FAQ answers in one list | Same answer length band (all one sentence, or all two short sentences) |
| CTA pairs / groups on one band | Same word-count band. No vague `Find out more` beside outcome CTAs |

If one sibling needs more detail, cut the long one or grow the short ones together. Never ship unbalanced siblings.

## Punctuation and formatting (this project)

### Forbidden in user-facing copy

- Em dash: `—`
- Double hyphen used as an em dash: `--`
- Semicolon: `;`

Split into two sentences, use a comma, or rephrase with `and` / `or`.

### Allowed

- Periods and commas
- Question marks and exclamation marks (sparingly)
- Colons in short labels only when needed (`Commission update: Accepted`)
- Apostrophes in contractions (`We'll`, `can't`)
- Middle dot is not needed in email sign-off. Prefer:

```
Thanks,
Sandra
```

- Ellipsis (`…`) only for in-progress states: `Saving…`, `Sending…`

### Other formatting

- Prefer short sentences over parenthetical asides.
- Sentence case for titles and buttons (not Title Case Every Word), unless an existing pattern requires otherwise.

## By message type

### Ledes

- State purpose in one line.
- Do not explain the full email or backend process in a card lede.
- Example good: `Confirm with your password. We'll email a link to the new address.`
- Example avoid: long process + “replies not monitored” in the same UI card.

### Buttons

- Verb + object when helpful.
- Loading label mirrors the action: `Save profile` → `Saving…`.
- Destructive actions name the object: `Cancel order`, `Delete listing`.

### Errors

- Say what failed in plain language.
- Say how to fix it when possible.
- Never blame the user. Never show raw codes alone (`Error 422`).
- Example: `Your request did not send. Try again in a moment.`

### Empty states

- What is missing + one next action.
- Example: `No orders yet. Purchases made while signed in appear here.`

### Emails

- **From name:** `Sandra Armstrong` (brand lives here, not in every subject).
- **Subject:** task only. Do not append `(Sandra Armstrong)` or put the brand in the subject. Examples: `Reset your password`, `Verify your email`, `Update on your commission request`.
- **Close:** warm and personal.

```
Thanks,
Sandra
```

- **Footer:** automated notice and Contact link when useful. Do not put `Calgary, AB` in every transactional sign-off. Location belongs on Contact / About.
- Body: why they got the email, the one action, expiry if relevant.
- Never ask users to reply to a noreply address.
- Never use the brand as an adjective (`Sandra Armstrong password`).

## SEO

Length numbers: see **SEO and social discovery** in Length. Summary:

- **Meta title:** unique per route. Primary topic early. Brand at the end (`… | Sandra Armstrong`). Stay near 50–60 characters so SERP truncation is less likely.
- **Meta description:** unique, benefit-led, natural keywords (wood mosaic, Calgary, commission, shop). Aim ~150–160 characters. Match on-page intent. Do not keyword-stuff.
- **H1:** one clear page title. Need not match the meta title word-for-word. Meta is for the SERP. H1 is for the reader on the page.
- Clear nav labels and headings help usability. Usability supports SEO indirectly. Do not sacrifice clarity for keywords in buttons or errors.

## Consistency checklist

Before shipping copy:

1. **Hard:** sibling / similarly labelled sections match structure and length (±20% words, same sentence/paragraph count). See Hard rule 3.
2. Pronoun matches the surface (I on story / contact studio voice, you on product UI). No I + Sandra narrator mix in one block.
3. Brand name not repeated without need. Never brand-as-adjective on account nouns.
4. Length fits the Target/Cap tables in Length (not only “sounds short”).
5. No em dashes (`—`) and no semicolons (`;`) in user-facing prose. See Hard rules.
6. Inventory row updated in [`copy-inventory.csv`](copy-inventory.csv) (see [`inventory.md`](inventory.md)).

## Spreadsheet vs live site

[`copy-inventory.csv`](copy-inventory.csv) **Improved copy** is a proposal queue. It is **not** live until someone edits the code (or email templates) and sets Status to `Implemented`. Filling Improved does not change the website by itself.

## Anti-patterns

- Marketing fluff in form hints.
- Explaining automation policy on every settings card.
- Switching between `Password` and `Change password` for sibling cards.
- One FeatureRow with two paragraphs next to a sibling with half a sentence.
- Vague CTA (`Find out more`) beside outcome CTAs (`Shop originals`).
- Stuffing Sandra into every commission step description.
- Meta titles that are slogans with no page topic.
- Error copy that only says `Something went wrong` with no next step when a next step exists.
