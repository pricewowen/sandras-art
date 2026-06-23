# Site map

**Project:** Sandra's Art  
**Version:** 0.2 (demo)

Visual diagram: `mvp-site-map-diagram.svg` (original site structure; some admin and filter items are future).

---

## Routes

| Route | Page |
|-------|------|
| `/` | Home |
| `/portfolio` | Portfolio gallery |
| `/portfolio/[id]` | Artwork detail |
| `/commission` | Commission form |
| `/about` | About |
| `/contact` | Contact |
| `/sign-in` | Admin sign in |

**Primary nav (left to right):** Home · Portfolio · Commission · Contact · About  
**Utility:** Sign in (visually separate from primary nav)

---

## User flows

### Browse portfolio

Home → Portfolio → filter (All / Wall Art / Tables) → click artwork card → Artwork detail

On detail, user can go **Back to Portfolio** or tap **Request Similar Piece** → Commission form.

### Request a commission

**Path A:** Home → Commission → fill form → Submit → success confirmation

**Path B:** Home → Portfolio → Artwork detail → Request Similar Piece → Commission → Submit → success

**Path C:** Portfolio (empty filter result) → message with link → Commission

### Learn about the artist

Home → About → read artist story, process steps, and materials

### Contact

Home → Contact → tap email (`mailto:`), phone (`tel:`), or Instagram (new tab)

### Admin (future — not in demo UI)

Sign in → Admin dashboard (manage portfolio, view commissions)

---

## Portfolio categories

**MVP filters:** All · Wall Art · Tables

**Future:** Commissions category filter (listed in original site map; not in current mockups)

---

## Commission form fields

Grouped as **Contact Information** and **Work Details**.

| Field | Required |
|-------|----------|
| First name | Yes |
| Last name | Yes |
| Email | Yes |
| Phone | Yes |
| City / location | Yes |
| Type of piece | Yes |
| Dimensions | No |
| Style preferences | No |
| Color preferences | No |
| Timeline | Yes |
| Budget range | No |
| Project description | Yes |

After submit: loading state → success message (or inline errors on failure). Disable submit while sending.
