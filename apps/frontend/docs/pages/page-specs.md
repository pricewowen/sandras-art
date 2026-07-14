# Page specs

Per-page layout, content sections, and how users interact. Aligns with `design/ui-ux-practices.md` (colors, typography, spacing, accessibility).

---

## Global (all public pages)

| Element | Behavior |
|---------|----------|
| Header | Logo links home. Primary nav shows active page (same accent style as filters). Sign in separated as utility link. |
| Footer | Thin; Instagram (and optional social). Same treatment on every page. |
| Mobile nav | Hamburger under 768px. Touch targets 44–48px. |
| H1 | One main H1 per page. |
| Colors | White background, black text. Header/footer black with white text. Home sections alternate white and `#EFEFEF` bands. Buttons use black/white — not blue. |
| Main content | Full-bleed section backgrounds; shared `--content-gutter` and max-width container align header, main, and footer content. |

---

## Home (`/`)

Layout follows the E J Wood Fine Art reference pattern (Impulse theme): full-width hero banners, centered rich-text strips, 50/50 feature rows, collection grids, about row, logo bar, commission hero, Instagram grid, and category collection cards. White/black tokens apply throughout.

### Sections (in order)

1. **Hero (550px)** — full-width image, bottom-centered subtitle + title + single CTA button.
2. **Rich text** — centered narrow quote block.
3. **Feature row** — image left, text right: commissions spotlight with subheading, body copy, button.
4. **Collection grid** — centered section title + 4-column product grid (square images, title + price).
5. **About feature row** — text left, image right: artist bio with CTA to About.
6. **Logo bar** — horizontal studio highlights strip.
7. **Second collection grid** — e.g. Wall Art category.
8. **Commission hero (450px)** — centered overlay text + inverse button.
9. **Feature row** — portfolio spotlight with shop CTA.
10. **Studio + Instagram** (`#EFEFEF` band) — centered “Latest from the studio” heading, Instagram handle link, and static 8-tile image grid in one section (no live API).
11. **Category collections** (white band) — 3 square collection cards with divider above.
12. **Footer**

**Scroll behavior:** Normal document scroll (no snap). Section spacing uses full-bleed `home-band` backgrounds with internal padding (bands stack flush; no inter-section margins).

### User interaction

| Action | Result |
|--------|--------|
| Click artwork tile | Navigate to `/portfolio/[id]` |
| Click hero / feature / collection CTA | Navigate to linked page |
| Click nav link | Navigate to that page |
| Tap logo | Return home |

### Responsive

| Breakpoint | Layout |
|------------|--------|
| Mobile | Hero text bottom-centered. Feature rows stack (image then text). Product grid 2 columns. Instagram 2 columns. |
| Tablet | Product grid 2 columns. Instagram 4 columns. |
| Desktop | Feature rows 50/50 with inset margins. Product grid 4 columns. Instagram 4 columns (2 rows). Category cards 3 columns. |

---

## Portfolio (`/portfolio`)

### Sections

1. **H1** — e.g. "Portfolio"
2. **Category filters** — All · Wall Art · Tables (same active-state pattern as nav)
3. **Artwork grid** — cards with image, title, dimensions
4. **Pagination** — prev/next or page numbers below grid
5. **Footer**

### User interaction

| Action | Result |
|--------|--------|
| Tap filter | Grid updates; active filter clearly styled |
| Tap card (anywhere) | Navigate to `/portfolio/[id]` |
| Filter returns zero items | Empty message + link to Commission |
| While loading | Skeleton or spinner |
| Paginate | Load next/previous page of results |

### Responsive

| Breakpoint | Grid |
|------------|------|
| Mobile | 1 column; filters horizontal scroll if needed |
| Tablet | 2 columns |
| Desktop | 3–4 columns |

---

## Artwork detail (`/portfolio/[id]`)

### Sections

1. **Back to Portfolio** link
2. **Image** — primary artwork photo (lazy-load; descriptive alt text)
3. **Title** (title case), **price**, optional **Sold** badge
4. **Metadata** — dimensions, medium (same text color; label + value pairs)
5. **Description**
6. **Request Similar Piece** — primary button → `/commission`
7. **Footer**

### User interaction

| Action | Result |
|--------|--------|
| Back link | Return to `/portfolio` |
| Request Similar Piece | Open commission form |
| Invalid or missing ID | Friendly error message (not a blank page) |

### Responsive

| Breakpoint | Layout |
|------------|--------|
| Mobile | Image full width on top; details stacked below; CTA full width |
| Desktop | Image left, details right |

---

## Commission (`/commission`)

### Sections

1. **H1** — e.g. "Request a Commission"
2. **Contact Information** — first name, last name, email, phone, city
3. **Work Details** — piece type, dimensions, style preferences, color preferences, timeline, budget, description
4. **Submit** — primary button
5. **Footer**

### User interaction

| Action | Result |
|--------|--------|
| Fill required fields | Enable submit |
| Submit (valid) | Loading state → success confirmation (`aria-live` for screen readers) |
| Submit (invalid) | Inline errors under fields; do not rely on color alone |
| Submit while loading | Button disabled (prevent double submit) |

Required fields marked with `*`. Labels above inputs; placeholders are hints only.

### Responsive

| Breakpoint | Layout |
|------------|--------|
| Mobile | Single column; full-width submit |
| Tablet+ | Two columns where appropriate (e.g. first/last name side by side at ≥768px) |

---

## Contact (`/contact`)

### Sections

1. **Eyebrow** — e.g. "GET IN TOUCH"
2. **H1** — "Contact Sandra"
3. **Short intro line**
4. **Contact cards** — email, Instagram, phone (consistent card style)
5. **Location and hours** — same card/grid alignment as contact methods
6. **Footer**

### User interaction

| Action | Result |
|--------|--------|
| Tap email | Opens mail client (`mailto:`) |
| Tap phone | Initiates call on mobile (`tel:`) |
| Tap Instagram | Opens profile in new tab (`rel="noopener noreferrer"`) |

---

## About (`/about`)

### Story progression

Who → Why → How → Materials → Invite

### Sections

1. **Meet** — large studio portrait + name + lead; primary commission CTA, secondary portfolio
2. **Artist statement** — large declarative headline + body; macro tree-ring image
3. **How a piece is made** — wide process photo + three large step titles (choose, compose, finish)
4. **Materials with a source** — woods still-life + named material notes (walnut, birch/maple, epoxy)
5. **Work with me** — commission invite with in-situ mosaic image; shop secondary

All imagery lives under `/images/about/` and is unique to this page (no shared process/studio reuse).

### User interaction

| Action | Result |
|--------|--------|
| Scroll | Read-only; no form on this page |
| Primary CTAs | Navigate to `/commission` |
| Secondary CTAs | Navigate to `/portfolio` (meet) or `/shop` (invite) |

### Responsive

| Breakpoint | Layout |
|------------|--------|
| Mobile | Sections stack; images full width; steps stack |
| Desktop (~900px+) | Meet / statement / woods / invite as 50/50; making steps in three columns |

---

## Sign in (`/sign-in`)

Shared sign-in for **admin** (Sandra) and **customer** accounts. Same page, same header link; JWT role determines where the user lands after login.

### Sections

1. **Same header/footer** as public pages
2. **Form** — email, password, submit
3. **Optional side panel** (tablet+) — subtle wood texture (`public/images/textures/`), not a busy artwork photo

### User interaction

| Action | Result |
|--------|--------|
| Submit valid admin credentials | Redirect to `/admin/commissions` |
| Submit valid customer credentials | Redirect to prior page or account/reviews *(Sprint 5)* |
| Submit invalid | Inline error |
| Password show/hide | Toggle icon (neutral color, not red) |

**Not in MVP:** Customer registration UI (Sprint 5), forgot password.

### Responsive

| Breakpoint | Layout |
|------------|--------|
| Mobile | Form only; no split hero |
| Tablet+ | Optional subtle texture beside form |

---

## States to implement (public pages)

| Page | States |
|------|--------|
| Portfolio | Loading, empty (after filter), error |
| Artwork detail | Loading, error (invalid ID) |
| Commission | Loading on submit, success, validation errors |

---

## Future (do not build in demo)

- Admin dashboard and artwork CRUD
- Pay online / Helcim checkout on detail page
- Instagram **live** API feed on Home
- Commissions portfolio filter
- Lightbox / image zoom on detail
