# UI/UX Best Practices (Agent Guide)

**Purpose:** Rules for agents and developers when designing or implementing Sandra Armstrong frontend.  
**Audience:** Coding agents, frontend — Owen (Anagha assistance), reviewers.  
**Standards target:** WCAG **2.2 Level AA** where applicable; platform guidance (Apple HIG, Material) for touch targets.  
**Status:** Sprint 4 (2026-07-23) — align nav, auth, commission, and legal with `siteNav.ts` and page specs.

---

## Core principles

### 60-30-10 rule (color and visual weight)

The industry-standard **60-30-10 rule** balances layout and color:

| Share | Role | Examples (warm system) |
|-------|------|----------|
| **~60%** | Dominant / neutral | White page (`--color-bg`) |
| **~30%** | Secondary | Cream / warm alt surfaces (`--color-surface-alt`, `--color-surface-warm`, home bands) |
| **~10%** | Accent | Umber / ochre CTAs and labels (`--color-umber`, `--color-ochre`) |

These are **visual weight** guides, not exact pixel math. They should sum to 100%.

Do not let accents compete with each other. **One primary action per section.**

*(Note: Some teams say "80-20" for dominant vs rest, or misuse "80/40/10" — that split exceeds 100% and is not a standard rule.)*

### Scalable typography

- Font sizes use **`px` only** (no `rem`/`em` for `font-size`).
- Every size is a **whole even number of px** (divisible by **2**): `12px` OK, `13px` / `12.5px` not.
- Prefer the shared tokens: **16, 24, 32, 40, 48**. Extra even sizes (12, 14, 18, 20, …) are allowed when needed.
- **Do not change `font-size` mid-line** inside one element (no nested spans that enlarge/shrink type within the same line). Hierarchy is between elements.
- **`clamp()` is OK for layout** (padding, gaps, gutters). **Do not use `clamp()` / `rem` for `font-size`** — use even px tokens or media-query token swaps.
- Prefer font weights **400 / 600 / 700**.
- **Form inputs:** **16px minimum** (below 16px, iOS Safari often zooms on focus)
- **Body text:** **16px** default
- Line length: **~45–75 characters** per line for body copy. In CSS use **`max-width: 60–65ch`**

### Typography consistency

- **Serif (Lora)** for display headings and quotes only
- **Sans (Source Sans 3)** for nav, forms, and body
- Same font family, weight, and style rules on every page
- Limit loaded families to **2** (hard max)

### Keyboard accessibility

- All interactive elements reachable by **Tab** (logical DOM order, not just visual left-to-right)
- Visible **focus indicators** on links, inputs, buttons, filters, menu (WCAG 2.4.7; do not remove outline without a visible replacement)
- Use semantic controls (`button`, `a`, `input`, `select`)
- **Skip link** to main content (WCAG 2.4.1 Level A when nav/header repeats)
- Avoid **`tabindex` > 0**; rely on logical DOM order
- Keyboard shortcuts are optional for MVP; basic tab navigation is required

### Explicit colors (no mixing)

- **Colors only via CSS variables** — no raw hex/rgb in components or page styles. Add light + dark pairs in `globals.css` first, then `var(--token)`.
- **Never** use `color-mix(...)` or translucent/`opacity` text as a mute stand-in.
- All colors are **explicit** hex / rgb / rgba values exposed as CSS variables.
- Hierarchy via size, weight, spacing, or dedicated muted tokens (`--color-text-muted`, `--color-text-subtle`) defined for **both** light and dark — not alpha on the main text color.
- **Brand text color** (umber / ochre / `--color-accent-label`): only on **buttons** and **section eyebrows/subtitles** (`.subheading`, collection eyebrows — e.g. “Get in touch”, “Step 1 of 3”). Do not use brand color for body, nav, meta, prices, search badges, or icons.
- **Semantic colors only** for errors, warnings, success, and disabled states (see Color semantics).
- Single `logo-v2.png` / `favicon-v2.png` brand marks on all pages.

### Accessible contrast

**WCAG 2.2 Level AA (text):**

| Text type | Minimum contrast |
|-----------|------------------|
| Normal text (< 18pt / 24px regular) | **4.5:1** |
| Large text (≥ 18pt / 24px regular, or ≥ 14pt / ~18.67px bold) | **3:1** |

Also check:

- **No dark on dark, no light on light:** text and icons must stay readable on every surface in **light and dark**
- **UI components and graphics** (icons, input borders): **3:1** against adjacent colors (WCAG 1.4.11)
- Do not rely on **color alone** for meaning (WCAG 1.4.1). Add text, icons, or patterns for errors, links, and states
- Placeholder text must not replace visible labels
- **Disabled controls** are exempt from text contrast requirements (WCAG 1.4.3), but must still use `disabled` / `aria-disabled` and look inactive

### Theme (warm + dark pairs)

**Warm brand system** with **light and dark** (system preference and/or `data-theme`).

| Role | Light | Dark |
|------|-------|------|
| Page / surfaces | White + cream alts | Dark warm surfaces (`globals.css` dark tokens) |
| Text | Near-black / black | Near-white |
| Accent | Umber / ochre | Ochre / umber (paired for contrast) |
| Header / footer | Black chrome | Same or dark-paired chrome |

- Every explicit light-mode color token **must** have a readable dark counterpart.
- Primary / secondary buttons use warm accent tokens (not a separate blue CTA).
- Artwork photos stay full color; UI chrome follows the warm token set.
- Borders / dividers: explicit border tokens for light and dark (no `color-mix` to invent them).

### Color semantics

Users bring expectations from the web. Use color **by meaning**, not decoration.

| Color | Usual meaning | Use for |
|-------|---------------|---------|
| **Blue** | Link (convention) | Often used for text links, but **WCAG does not require blue**. Links must be distinguishable **without color alone** (underline, icon, or bold). **Not** primary buttons (those use warm accent tokens) |
| **Red** | Error, danger, destructive | Validation errors, failed submit, destructive confirms. **Not** neutral controls (e.g. password show/hide) |
| **Yellow / amber** | Warning, caution | Non-blocking alerts, unsaved changes. Include clear text; yellow on white often **fails contrast** — test or use amber/dark text |
| **Green** | Success (convention) | Confirmations, success messages. Not a WCAG requirement — always include text |
| **Grey / muted** | Inactive, disabled, secondary | Use **explicit muted / disabled tokens** (light + dark pairs). **Not** `opacity` or `color-mix` on the main text color. Use **`disabled` / `aria-disabled`**. **Not** for body copy or active nav |

**Brand colors (this project):** warm white / cream surfaces, umber + ochre accents, with paired dark-mode tokens in `globals.css`.

**Rules:**
- Primary buttons use warm accent tokens (umber/ochre), not blue.
- Red only for errors and destructive actions.
- Disabled uses explicit disabled tokens (light + dark) — not ad-hoc grey mixes.
- Yellow/amber only for warnings, with text (not color alone).
- Body links: **underline or other non-color cue** (WCAG 1.4.1). Color can match link tokens if the cue is clear.
- **No `color-mix`.** Explicit values only.

Always pair semantic color with **text or an icon** for errors, warnings, and success.

### Dynamic visual elements

Animations and micro-interactions can help when used sparingly:

- Respect **`prefers-reduced-motion: reduce`** (reduce or remove non-essential animation)
- Prefer subtle hover/focus over motion-heavy UI
- **Carousels:** avoid autoplay; provide pause/stop and manual controls; carousels often hurt accessibility and engagement — use only when necessary
- Art/gallery sites: lazy-load images; lightbox on detail is optional (future)

### Clear section separation

Separate sections with one or more of:

- Vertical spacing (48–64px desktop, 32–48px mobile)
- Typography (H2/H3 hierarchy)
- Background tint (e.g. off-white block)
- Dividers only when spacing alone is not enough

### Consistent spacing

- Use a **2 / 4 / 8 spacing scale** for padding, margins, and gaps (e.g. 4, 8, 12, 16, 24, 32, 48, 64px) — even px only; no one-off odd gaps (`13px`, `15px`)
- **8px** is the main step; **4px** for fine tuning; **16px+** for section gaps
- Same card padding and grid gutters across pages
- Align related elements to a shared column grid

### Design system consistency

- Reuse components: buttons, inputs, cards, nav, footer
- One active-state pattern (nav, filters, tabs)
- Document tokens: colors, type scale, spacing, radius (PROJ-19)
- Same header, footer, and logo treatment on every public page

### Mobile responsiveness

- **Breakpoints (team convention):** mobile `<768px`, tablet `768–1023px`, desktop `≥1024px` (align with your CSS framework if different)
- Mobile-first: stack columns; collapse nav (e.g. hamburger or drawer) when links do not fit
- **Touch targets:** aim for **44×44px** (Apple HIG) or **48×48px** (Material) on primary controls. WCAG 2.2 **2.5.8** allows **24×24px** minimum with exceptions (inline text links, native controls, essential layout) — do not treat 24px as the goal for buttons, nav, or filters
- Forms: single column on narrow screens; full-width primary submit is common

### User feedback

Every async or destructive action needs feedback:

| Action | Feedback |
|--------|----------|
| Button click | Hover, focus, active, disabled states (`disabled` or `aria-disabled`) |
| Form submit | Loading state (`aria-busy` where helpful), then success or inline errors |
| API fetch | Skeleton or spinner; empty and error states |
| Dynamic status | Use **`aria-live="polite"`** (or role="status") for toasts and inline success/error so screen readers announce updates |
| Filter with no results | Message + suggested next step |

Required for public browse/forms: portfolio/shop loading/empty, commission success/errors (per step), detail error for invalid ID, auth submit feedback.

### Minimal cognitive load

- One primary task per screen
- Progressive disclosure: show detail on demand, not all at once (e.g. commission multi-step)
- Reduce caption density on cards (title + one line, not three)
- Remove placeholder content that looks final (fake testimonials, duplicate rows)
- Do not surface incomplete features as finished

### Clear navigation

- Users should know **where they are** (active nav, one main **H1**, back link on detail)
- **Primary nav** (`siteNav.ts` `mainNavLinks`): Home · Commission · Shop · Portfolio · About · Contact. Header omits Home (logo links home).
- Utility actions (**Sign in**) visually distinct from main nav; open auth modal (or `/sign-in`)
- Footer Explore mirrors primary routes + Sign in; footer Legal: **Privacy Policy** · **Terms of Use**
- Admin header (admin routes only): Listings · Works | Requests · Orders; Account menu includes Users for all admins (staff create/edit is SUPER_ADMIN only)
- Consistent labels ("Sign in" / "Sign up")

---

## Additional guidelines (recommended)

### Forms

- Visible **labels** above fields; placeholders are hints only (WCAG 3.3.2)
- Mark **required** fields; match schema/API
- Inline validation messages near the field; associate errors with `aria-describedby` / `aria-invalid` where appropriate
- Correct `type`, `autocomplete`, and `for`/`id` label pairing
- **Commission:** multi-step (Contact → Project → Creative brief); optional phone; mapper packs extras into API fields
- **Sign up:** require Terms + Privacy checkbox (`acceptedTerms`) with links to `/terms` and `/privacy`
- **Commission form:** same Terms + Privacy checkbox on the last step before submit (`acceptedTerms`, client-only)

### Affordance and interaction

- **`button`** for actions (submit, toggle, open menu). **`a` / `Link`** for navigation (change URL or in-page anchor). Do not use `div` click handlers for primary actions
- Clickable cards and links should look clickable (hover, cursor, focus)
- Entire portfolio card links to detail where possible (**one link per card; no nested interactive elements**)
- Never remove focus outlines without a **visible focus replacement** token
- Contact email, phone, Instagram use `mailto:`, `tel:`, and external links with `rel="noopener noreferrer"` when opening new tabs

### Images and performance

- Responsive images with fixed **aspect-ratio** to prevent layout shift (CLS)
- **Alt text:** decorative images `alt=""`; informative images get meaningful description (title + medium for artwork)
- Lazy-load below-the-fold; WebP/AVIF with fallbacks in production (Sprint 4)
- Compress hero and gallery assets; size images to displayed dimensions

### Error prevention and recovery

- Confirm before delete (admin)
- Disable submit while loading to prevent double submit
- Friendly copy for 404 and invalid artwork ID
- **Sign up** and **forgot/reset password** are in MVP (built). Reset email needs SMTP + `FRONTEND_BASE_URL`.
- Shop **Purchase** / checkout: `ShopPurchaseForm` + `checkoutArtwork()` — Stripe when `STRIPE_SECRET_KEY` set; logging stub message otherwise
- Auth modal: lock body scroll while open; dialog body must scroll on short/mobile viewports (`overflow-y: auto`)

### Content and hierarchy

- **One main H1 per page** for document structure (best practice; do not skip heading levels)
- Title case for artwork titles; avoid unnecessary ALL CAPS
- Social proof needs attribution (name/source) or remove until real
- Do not invent testimonials without client-approved content

### Elevation and borders

- One rule for cards: same shadow/border everywhere, or flat everywhere — reuse shared radius and elevation tokens; do not invent a new card chrome per page
- Input borders visible enough to meet **3:1** non-text contrast; clear focus state

---

## Agent checklist (before shipping UI)

- [ ] 60-30-10 visual weight: one clear primary action per section
- [ ] Type: even whole `px`, preferred 16/24/32/40/48; no mid-line size changes; **16px+ on form inputs**; `clamp` not used for `font-size`
- [ ] Focus visible on all interactive elements; `prefers-reduced-motion` respected
- [ ] **Warm theme + light/dark pairs** (not white/black-only); colors only via tokens; no `color-mix` / opacity-muted text; brand text only on buttons / eyebrows
- [ ] Color semantics: red = errors; yellow = warnings; explicit muted/disabled tokens; links need non-color cue
- [ ] Spacing follows **2 / 4 / 8** scale; shared radius/elevation; sections clearly separated
- [ ] Nav order matches `siteNav.ts`; footer Explore + Legal (Privacy / Terms); same logo treatment
- [ ] Mobile: responsive nav, stacked layouts, ~44–48px touch targets; auth modal body scrolls
- [ ] Loading, empty, error, and success states implemented
- [ ] Forms: labels, required markers, inline errors; commission multi-step + `acceptedTerms`; sign-up `acceptedTerms`
- [ ] Images: appropriate alt text, aspect-ratio, lazy-load where appropriate
- [ ] Shop checkout uses Stripe when configured
- [ ] `button` vs `Link`; no nested interactive elements
