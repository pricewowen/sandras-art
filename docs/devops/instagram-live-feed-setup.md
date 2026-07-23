# Instagram live feed setup

**Updated:** July 22, 2026
**Author:** Anagha Roy

The homepage "From the studio" section pulls live posts from Instagram via the Instagram Graph API. If it can't reach Instagram (missing token, expired token, network issue), it automatically falls back to the curated static images in `instagramPosts.ts` — the homepage never breaks either way.

## What you need

- An `INSTAGRAM_ACCESS_TOKEN` value 

## Local setup

1. Add this line to `apps/frontend/.env.local` (create the file if it doesn't exist):
2. Restart the frontend dev server (`npm run dev` in `apps/frontend`)
3. Visit the homepage — the "From the studio" section should show live posts from `@sandraarmstrong_art` instead of the static workshop images

If you don't set this variable at all, the site still works fine — it just shows the curated static images, same as before this feature existed.

## Deployment (Azure)

Whoever manages the Azure deployment needs to add the same `INSTAGRAM_ACCESS_TOKEN` value as an environment variable in the production configuration — the same way other secrets (`POSTGRES_PASSWORD`, `JWT_SECRET`, etc.) are configured there. Without it, the live site will just show the static fallback images — nothing breaks, it just won't show live content until this is set.

## The accounts involved

- **Instagram:** `@sandraarmstrong_art` (Business account) — login and access token shared in the team group chat
- **Facebook Page:** "Sandra Armstrong" — linked to the Instagram account via a Business Portfolio
- **Facebook Developer app:** "Sandra Armstrong Feed" — this is where the API access and token come from

## Generating a new token (if the current one stops working)

Tokens generated through the Facebook Developer Dashboard appear to be long-lived, but this hasn't been fully confirmed — if the feed silently falls back to static images after some time, the token may have expired. To generate a new one:

1. Go to [developers.facebook.com](https://developers.facebook.com), log in with the shared Facebook account
2. Open the app ("Sandra Armstrong Feed") → **Use cases → Instagram API → Customize**
3. Under "2. Generate access tokens," find `sandraarmstrong_art` and click **Generate token**
4. Click **Allow** on the permission screen
5. Copy the new token and update it in `.env.local` (local) and Azure's environment config (production)

## Known limitations / follow-ups

- Token refresh is currently manual — there's no automated refresh yet. Worth revisiting if this becomes a recurring chore.
- Video and carousel (multi-photo) post types are supported in code and have been tested with real posts, so new content of any type from Sandra should display correctly without further changes.
- Currently showing placeholder/test photos posted for testing — will be replaced automatically once Sandra posts real content, no code changes needed.

## Code locations

- `apps/frontend/src/lib/data/fetchLiveInstagramPosts.ts` — fetches and converts live posts
- `apps/frontend/src/components/home/InstagramFeed.tsx` — renders the section, decides live vs. fallback
- `apps/frontend/src/lib/data/contact.ts` — Instagram URL/handle used in footer, Contact page, and this feed
- `apps/frontend/next.config.js` — has Instagram's CDN domains whitelisted for image loading