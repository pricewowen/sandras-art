# Instagram live feed setup

**Updated:** July 22, 2026
**Author:** Anagha Roy

The homepage "From the studio" section pulls live posts from Instagram via the Instagram Graph API. Cards link to each post’s `permalink`. If the token is missing, expired, or the API fails, the section stays visible with an error notice (same pattern as offline shop “Studio originals”) — Open Instagram + Contact — instead of curated static media.

Former local workshop Instagram placeholders live outside the git repo at the CAPSTONE workspace root (`CAPSTONE/instagram/`) and are not served by Next.

## What you need

- An `INSTAGRAM_ACCESS_TOKEN` value 

## Local setup

1. Add this line to `apps/frontend/.env.local` (create the file if it doesn't exist):
2. Restart the frontend dev server (`npm run dev` in `apps/frontend`)
3. Visit the homepage — the "From the studio" section should show live posts from `@sandraarmstrong_art`, each card linking to that post’s Instagram URL

If you don't set this variable at all, the homepage still loads; the Instagram section shows an error notice until a token is configured.

## Deployment (Azure)

Whoever manages the Azure deployment needs to add the same `INSTAGRAM_ACCESS_TOKEN` value as an environment variable in the production configuration — the same way other secrets (`POSTGRES_PASSWORD`, `JWT_SECRET`, etc.) are configured there. Without it, the live site shows the same error notice as a failed fetch — nothing breaks, it just won't show live posts until this is set.

## The accounts involved

- **Instagram:** `@sandraarmstrong_art` (Business account) — login and access token shared in the team group chat
- **Facebook Page:** "Sandra Armstrong" — linked to the Instagram account via a Business Portfolio
- **Facebook Developer app:** "Sandra Armstrong Feed" — this is where the API access and token come from

## Generating a new token (if the current one stops working)

Tokens generated through the Facebook Developer Dashboard appear to be long-lived, but this hasn't been fully confirmed — if the feed starts showing the error notice after some time, the token may have expired. To generate a new one:

1. Go to [developers.facebook.com](https://developers.facebook.com), log in with the shared Facebook account
2. Open the app ("Sandra Armstrong Feed") → **Use cases → Instagram API → Customize**
3. Under "2. Generate access tokens," find `sandraarmstrong_art` and click **Generate token**
4. Click **Allow** on the permission screen
5. Copy the new token and update it in `.env.local` (local) and Azure's environment config (production)

## Known limitations / follow-ups

- If Graph returns `API access blocked` (OAuthException code 200), the token/app is restricted on Meta’s side — regenerate the token under **Use cases → Instagram API**, confirm the app isn’t disabled, and that `@sandraarmstrong_art` is still linked. Code cannot bypass this; the homepage shows the error notice until Meta accepts the token again.
- Token refresh is currently manual — there's no automated refresh yet. Worth revisiting if this becomes a recurring chore.
- Video and carousel (multi-photo) post types are supported in code and have been tested with real posts, so new content of any type from Sandra should display correctly without further changes.
- Currently showing placeholder/test photos posted for testing — will be replaced automatically once Sandra posts real content, no code changes needed.

## Code locations

- `apps/frontend/src/lib/data/fetchLiveInstagramPosts.ts` — fetches and converts live posts
- `apps/frontend/src/components/home/InstagramFeed.tsx` — renders the section, decides live vs. fallback
- `apps/frontend/src/lib/data/contact.ts` — Instagram URL/handle used in footer, Contact page, and this feed
- `apps/frontend/next.config.js` — has Instagram's CDN domains whitelisted for image loading