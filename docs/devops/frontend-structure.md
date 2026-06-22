# Frontend structure (`apps/frontend`)

Next.js 14 App Router application. All API calls go through the **API gateway** (`NEXT_PUBLIC_API_URL`).

**Team role:** Frontend (UI/UX) - Anagha  
**Related Jira:** PROJ-24, PROJ-25, PROJ-27

## Layout

- `src/app/` — routes (`/`, `/portfolio`, `/commission`, `/about`, `/contact`, `/sign-in`, `/admin/*`)
- `src/lib/api.ts` — API client (single gateway base URL)
- `src/types/` — TypeScript interfaces aligned with backend DTOs
- `public/` — static assets

## Environment

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8082/api/v1
```

## API integration status

| Feature | Status |
|---------|--------|
| Portfolio listing | Wired (`getArtworks`) |
| Commission submit | API helper exists; form page still mock |
| Admin login | API helper exists; sign-in page placeholder |
