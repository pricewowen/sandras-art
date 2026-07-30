# HttpOnly JWT + same-origin BFF

## Why

The browser must not store a JS-readable JWT (`document.cookie`). XSS can still *ride* a same-origin session, but it cannot *steal* the token string for reuse elsewhere.

## Shape (Capstone)

1. **Cookie bridge** — `POST /api/auth/login`, `logout`, `verify-email`, `confirm-email-change` call the Spring gateway, then `Set-Cookie` HttpOnly `jwt` on the Next origin.
2. **Session for UI** — `GET /api/auth/session` returns `{ authenticated, role, email, firstName }` (live `/auth/me` when possible).
3. **API proxy** — `app/api/v1/[...path]` forwards to `INTERNAL_API_URL`, attaching `Authorization: Bearer` from the cookie. Multipart bodies stream through. Mutating methods require same-origin CSRF (`Origin` / `Referer` vs `Host`).
4. **Dual bases** — Browser: `NEXT_PUBLIC_API_URL=/api/v1`. RSC + BFF upstream: `INTERNAL_API_URL` (gateway). Never call Next Route Handlers from RSC.

## Revert

Restore `NEXT_PUBLIC_API_URL` to the absolute gateway, remove or bypass `/api/auth/*` and `/api/v1/[...path]`, and reinstate client cookie writes only if urgently needed. Prefer reverting the BFF PR as a unit.
